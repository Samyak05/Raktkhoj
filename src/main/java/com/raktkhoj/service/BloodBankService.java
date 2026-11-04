package com.raktkhoj.service;

import com.raktkhoj.common.GeoUtil;
import com.raktkhoj.domain.BloodBank;
import com.raktkhoj.domain.BloodGroup;
import com.raktkhoj.dto.Dtos.BloodBankOut;
import com.raktkhoj.dto.Dtos.BloodBankSearchOut;
import com.raktkhoj.repository.BloodBankRepository;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class BloodBankService {
    private final BloodBankRepository banks;

    @Value("${raktkhoj.far-threshold-km:30}")
    private double farThresholdKm;

    public BloodBankSearchOut nearby(BloodGroup group, double lat, double lng, int radiusKm) {
        GeoUtil.validateCoords(lat, lng);
        var box = GeoUtil.boundingBox(lat, lng, radiusKm);
        List<BloodBankOut> found = new ArrayList<>();
        for (BloodBank b : banks.findByLatBetweenAndLngBetween(box.minLat(), box.maxLat(), box.minLng(), box.maxLng())) {
            int units = b.getStock().getOrDefault(group, 0);
            double dist = GeoUtil.haversineKm(lat, lng, b.getLat(), b.getLng());
            if (units > 0 && dist <= radiusKm) {
                found.add(new BloodBankOut(b.getId(), b.getName(), b.getAddress(), b.getCity(), b.getPhone(),
                        GeoUtil.round1(dist), units));
            }
        }
        found.sort(Comparator.comparingDouble(BloodBankOut::distanceKm));
        boolean far = found.isEmpty() || found.get(0).distanceKm() > farThresholdKm;
        String hint = far ? "No blood bank with stock nearby. Unable to travel? Search donors near you instead." : null;
        return new BloodBankSearchOut(group, found, far, hint);
    }
}
