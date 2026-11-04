package com.raktkhoj.web;

import com.raktkhoj.domain.BloodGroup;
import com.raktkhoj.dto.Dtos.BloodBankSearchOut;
import com.raktkhoj.service.BloodBankService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/blood-banks")
@RequiredArgsConstructor
public class BloodBankController {
    private final BloodBankService service;

    /** Step 1 of the flow. If nothing with stock is close, the app shows "Search donors near you". */
    @GetMapping("/nearby")
    public BloodBankSearchOut nearby(@RequestParam("blood_group") BloodGroup bloodGroup,
                                     @RequestParam double lat,
                                     @RequestParam double lng,
                                     @RequestParam(name = "radius_km", defaultValue = "100") int radiusKm) {
        return service.nearby(bloodGroup, lat, lng, Math.max(1, Math.min(radiusKm, 300)));
    }
}
