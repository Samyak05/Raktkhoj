package com.raktkhoj.service;

import com.raktkhoj.common.ApiException;
import com.raktkhoj.common.Eligibility;
import com.raktkhoj.common.GeoUtil;
import com.raktkhoj.domain.BloodRequest;
import com.raktkhoj.domain.Donor;
import com.raktkhoj.domain.DonorResponse;
import com.raktkhoj.domain.RequestStatus;
import com.raktkhoj.domain.ResponseStatus;
import com.raktkhoj.dto.Dtos.DonorCreate;
import com.raktkhoj.dto.Dtos.DonorOut;
import com.raktkhoj.dto.Dtos.DonorUpdate;
import com.raktkhoj.dto.Dtos.IncomingRequest;
import com.raktkhoj.repository.BloodRequestRepository;
import com.raktkhoj.repository.DonorRepository;
import com.raktkhoj.repository.DonorResponseRepository;
import java.time.LocalDate;
import java.util.Comparator;
import java.util.List;
import java.util.Map;
import java.util.function.Function;
import java.util.stream.Collectors;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class DonorService {
    private final DonorRepository donors;
    private final DonorResponseRepository responses;
    private final BloodRequestRepository requests;

    public Donor requireDonor(Long userId) {
        return donors.findByUserId(userId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Register as a donor first"));
    }

    public DonorOut toOut(Donor d) {
        LocalDate today = LocalDate.now();
        return new DonorOut(d.getId(), d.getName(), d.getBloodGroup(), d.getGender(), d.getCity(),
                d.getLat(), d.getLng(), d.getLastDonationDate(), d.isAvailable(),
                Eligibility.isEligible(d.getGender(), d.getLastDonationDate(), today),
                Eligibility.nextEligibleDate(d.getGender(), d.getLastDonationDate()));
    }

    @Transactional
    public DonorOut register(Long userId, DonorCreate b) {
        if (!Boolean.TRUE.equals(b.consent())) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Consent is required to register as a donor");
        }
        if (b.lastDonationDate() != null && b.lastDonationDate().isAfter(LocalDate.now())) {
            throw new ApiException(HttpStatus.UNPROCESSABLE_ENTITY, "Last donation date cannot be in the future");
        }
        if (donors.existsByUserId(userId)) {
            throw new ApiException(HttpStatus.CONFLICT, "Donor profile already exists");
        }
        Donor d = new Donor();
        d.setUserId(userId);
        d.setName(b.name().trim());
        d.setBloodGroup(b.bloodGroup());
        d.setGender(b.gender());
        d.setLat(b.lat());
        d.setLng(b.lng());
        d.setCity(b.city());
        d.setLastDonationDate(b.lastDonationDate());
        d.setConsent(true);
        return toOut(donors.save(d));
    }

    public DonorOut me(Long userId) {
        return toOut(requireDonor(userId));
    }

    @Transactional
    public DonorOut update(Long userId, DonorUpdate b) {
        Donor d = requireDonor(userId);
        if (b.name() != null) d.setName(b.name().trim());
        if (b.lat() != null) d.setLat(b.lat());
        if (b.lng() != null) d.setLng(b.lng());
        if (b.city() != null) d.setCity(b.city());
        if (b.lastDonationDate() != null) {
            if (b.lastDonationDate().isAfter(LocalDate.now())) {
                throw new ApiException(HttpStatus.UNPROCESSABLE_ENTITY, "Last donation date cannot be in the future");
            }
            d.setLastDonationDate(b.lastDonationDate());
        }
        if (b.available() != null) d.setAvailable(b.available());
        return toOut(donors.save(d));
    }

    /** Open requests this donor was matched to. The requester's phone is NOT included. */
    public List<IncomingRequest> incoming(Long userId) {
        Donor donor = requireDonor(userId);
        List<DonorResponse> pending = responses.findByDonorIdAndStatus(donor.getId(), ResponseStatus.NOTIFIED);
        Map<Long, BloodRequest> byId = requests.findAllById(
                        pending.stream().map(DonorResponse::getRequestId).toList())
                .stream().collect(Collectors.toMap(BloodRequest::getId, Function.identity()));
        return pending.stream()
                .map(p -> byId.get(p.getRequestId()))
                .filter(r -> r != null && r.getStatus() == RequestStatus.OPEN)
                .sorted(Comparator.comparing(BloodRequest::getCreatedAt).reversed())
                .map(r -> new IncomingRequest(r.getId(), r.getBloodGroup(), r.getUnits(), r.getHospitalName(),
                        r.getMessage(),
                        GeoUtil.round1(GeoUtil.haversineKm(donor.getLat(), donor.getLng(), r.getLat(), r.getLng())),
                        ResponseStatus.NOTIFIED, r.getCreatedAt()))
                .toList();
    }
}
