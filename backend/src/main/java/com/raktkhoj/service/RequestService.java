package com.raktkhoj.service;

import com.raktkhoj.common.ApiException;
import com.raktkhoj.common.Eligibility;
import com.raktkhoj.common.GeoUtil;
import com.raktkhoj.common.Links;
import com.raktkhoj.common.PhoneUtil;
import com.raktkhoj.domain.BloodRequest;
import com.raktkhoj.domain.Donor;
import com.raktkhoj.domain.DonorResponse;
import com.raktkhoj.domain.RequestStatus;
import com.raktkhoj.domain.ResponseStatus;
import com.raktkhoj.domain.User;
import com.raktkhoj.dto.Dtos.DonorCard;
import com.raktkhoj.dto.Dtos.MessagePreview;
import com.raktkhoj.dto.Dtos.RequestCreate;
import com.raktkhoj.dto.Dtos.RequestOut;
import com.raktkhoj.dto.Dtos.RespondIn;
import com.raktkhoj.dto.Dtos.RespondOut;
import com.raktkhoj.repository.BloodRequestRepository;
import com.raktkhoj.repository.DonorRepository;
import com.raktkhoj.repository.DonorResponseRepository;
import com.raktkhoj.repository.UserRepository;
import com.raktkhoj.service.MatchingService.Match;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.util.Map;
import java.util.function.Function;
import java.util.stream.Collectors;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class RequestService {
    private final BloodRequestRepository requests;
    private final DonorResponseRepository responses;
    private final DonorRepository donors;
    private final UserRepository users;
    private final MatchingService matching;
    private final ApplicationEventPublisher events;

    @Value("${raktkhoj.max-requests-per-hour:5}")
    private int maxPerHour;

    private static int radius(RequestCreate b) {
        return b.radiusKm() == null ? 25 : b.radiusKm();
    }

    private static RequestOut toOut(BloodRequest r, int notified) {
        return new RequestOut(r.getId(), r.getPatientName(), r.getBloodGroup(), r.getUnits(),
                r.getStatus(), r.getMessage(), r.getCreatedAt(), notified);
    }

    private BloodRequest ownRequest(Long requestId, Long userId) {
        return requests.findById(requestId)
                .filter(r -> r.getRequesterId().equals(userId))
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Request not found"));
    }

    /** The "message request page": auto-generated message + how many donors would be reached. */
    public MessagePreview preview(Long userId, RequestCreate b) {
        List<Match> matches = matching.find(b.bloodGroup(), b.lat(), b.lng(), radius(b), userId);
        return new MessagePreview(MessageBuilder.build(b), b.bloodGroup().compatibleDonors(), matches.size());
    }

    /** "Send message": create the request and notify every eligible, compatible donor nearby. */
    @Transactional
    public RequestOut create(Long userId, RequestCreate b) {
        long recent = requests.countByRequesterIdAndCreatedAtAfter(userId, LocalDateTime.now().minusHours(1));
        if (recent >= maxPerHour) {
            throw new ApiException(HttpStatus.TOO_MANY_REQUESTS, "Too many requests. Please try again later");
        }
        User user = users.findById(userId)
                .orElseThrow(() -> new ApiException(HttpStatus.UNAUTHORIZED, "User not found"));
        String contact = (b.contactPhone() == null || b.contactPhone().isBlank())
                ? user.getPhone() : PhoneUtil.normalize(b.contactPhone());

        BloodRequest r = new BloodRequest();
        r.setRequesterId(userId);
        r.setPatientName(b.patientName().trim());
        r.setPatientAge(b.patientAge());
        r.setPatientGender(b.patientGender());
        r.setBloodGroup(b.bloodGroup());
        r.setUnits(b.units());
        r.setLat(b.lat());
        r.setLng(b.lng());
        r.setHospitalName(b.hospitalName());
        r.setContactPhone(contact);
        r.setMessage(MessageBuilder.build(b));
        BloodRequest saved = requests.save(r);

        List<Match> matches = matching.find(b.bloodGroup(), b.lat(), b.lng(), radius(b), userId);
        List<DonorResponse> rows = new ArrayList<>();
        for (Match m : matches) {
            rows.add(new DonorResponse(saved.getId(), m.donor().getId()));
        }
        responses.saveAll(rows);
        events.publishEvent(new BloodRequestCreated(saved, matches.stream().map(Match::donor).toList()));
        return toOut(saved, matches.size());
    }

    /** Cards on the requester's screen. Accepted donors first; contact is revealed only on accept. */
    public List<DonorCard> donorCards(Long userId, Long requestId) {
        BloodRequest req = ownRequest(requestId, userId);
        List<DonorResponse> rows = responses.findByRequestId(req.getId());
        Map<Long, Donor> byId = donors.findAllById(rows.stream().map(DonorResponse::getDonorId).toList())
                .stream().collect(Collectors.toMap(Donor::getId, Function.identity()));

        List<DonorCard> cards = new ArrayList<>();
        for (DonorResponse resp : rows) {
            Donor d = byId.get(resp.getDonorId());
            if (d == null) continue;
            String phone = null;
            if (resp.getStatus() == ResponseStatus.ACCEPTED) {
                phone = users.findById(d.getUserId()).map(User::getPhone).orElse(null);
            }
            String wa = phone == null ? null : Links.whatsapp(phone,
                    "Hi " + d.getName() + ", thank you for responding to the blood request for " + req.getPatientName() + ".");
            cards.add(new DonorCard(d.getId(), d.getName(), d.getBloodGroup(), d.getCity(),
                    GeoUtil.round1(GeoUtil.haversineKm(req.getLat(), req.getLng(), d.getLat(), d.getLng())),
                    resp.getStatus(), phone, wa, phone == null ? null : "tel:" + phone));
        }
        cards.sort(Comparator.comparingInt((DonorCard c) -> c.status().ordinal())
                .thenComparingDouble(DonorCard::distanceKm));
        return cards;
    }

    /** Donor taps Accept/Ignore, then answers "donated in the last 3 months?". */
    @Transactional
    public RespondOut respond(Long userId, Long requestId, RespondIn in) {
        Donor donor = donors.findByUserId(userId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Register as a donor first"));
        DonorResponse resp = responses.findByRequestIdAndDonorId(requestId, donor.getId())
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Request not found"));
        BloodRequest req = requests.findById(requestId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Request not found"));

        if (resp.getStatus() != ResponseStatus.NOTIFIED) {
            throw new ApiException(HttpStatus.CONFLICT, "You already responded (" + resp.getStatus().json() + ")");
        }
        if (req.getStatus() != RequestStatus.OPEN) {
            throw new ApiException(HttpStatus.CONFLICT, "This request is already fulfilled");
        }

        resp.setRespondedAt(LocalDateTime.now());
        if (!in.accept()) {
            resp.setStatus(ResponseStatus.DECLINED);
            responses.save(resp);
            return new RespondOut(ResponseStatus.DECLINED, "No problem, thank you.", null, null);
        }
        if (in.donatedRecently() == null) {
            throw new ApiException(HttpStatus.UNPROCESSABLE_ENTITY, "Please answer: have you donated blood recently?");
        }
        // Trust the donor's answer AND our own records.
        boolean eligible = Eligibility.isEligible(donor.getGender(), donor.getLastDonationDate(),
                java.time.LocalDate.now());
        if (in.donatedRecently() || !eligible) {
            resp.setStatus(ResponseStatus.INELIGIBLE);
            responses.save(resp);
            return new RespondOut(ResponseStatus.INELIGIBLE,
                    "Thanks for letting us know. You can't donate right now.", null, null);
        }
        resp.setStatus(ResponseStatus.ACCEPTED);
        responses.save(resp);
        String wa = Links.whatsapp(req.getContactPhone(), "Hi, I'm " + donor.getName() + ". I can donate "
                + req.getBloodGroup().label() + " blood for " + req.getPatientName() + ".");
        return new RespondOut(ResponseStatus.ACCEPTED, "Thank you! Please contact the requester now.",
                req.getContactPhone(), wa);
    }

    @Transactional
    public RequestOut markFulfilled(Long userId, Long requestId) {
        BloodRequest req = ownRequest(requestId, userId);
        req.setStatus(RequestStatus.FULFILLED);
        requests.save(req);
        return toOut(req, responses.findByRequestId(req.getId()).size());
    }
}
