package com.raktkhoj.service;

import com.raktkhoj.common.Eligibility;
import com.raktkhoj.common.GeoUtil;
import com.raktkhoj.domain.BloodGroup;
import com.raktkhoj.domain.Donor;
import com.raktkhoj.repository.DonorRepository;
import java.time.LocalDate;
import java.util.Comparator;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class MatchingService {
    private final DonorRepository donors;

    public record Match(Donor donor, double distanceKm) {}

    /** Compatible + available + consented + eligible donors within radius, nearest first. */
    public List<Match> find(BloodGroup patientGroup, double lat, double lng, double radiusKm, Long excludeUserId) {
        var box = GeoUtil.boundingBox(lat, lng, radiusKm);
        LocalDate today = LocalDate.now();
        return donors.findCandidates(patientGroup.compatibleDonors(),
                        box.minLat(), box.maxLat(), box.minLng(), box.maxLng(),
                        excludeUserId == null ? -1L : excludeUserId)
                .stream()
                .filter(d -> Eligibility.isEligible(d.getGender(), d.getLastDonationDate(), today))
                .map(d -> new Match(d, GeoUtil.haversineKm(lat, lng, d.getLat(), d.getLng())))
                .filter(m -> m.distanceKm() <= radiusKm)
                .map(m -> new Match(m.donor(), GeoUtil.round1(m.distanceKm())))
                .sorted(Comparator.comparingDouble(Match::distanceKm))
                .toList();
    }
}
