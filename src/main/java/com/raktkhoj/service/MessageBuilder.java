package com.raktkhoj.service;

import com.raktkhoj.domain.BloodGroup;
import com.raktkhoj.dto.Dtos.RequestCreate;
import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;

/** Builds the standard broadcast message. NOTE: never includes the requester's phone number. */
public final class MessageBuilder {
    private MessageBuilder() {}

    public static String build(RequestCreate b) {
        String groups = b.bloodGroup().compatibleDonors().stream()
                .map(BloodGroup::label).collect(Collectors.joining(", "));
        List<String> lines = new ArrayList<>();
        lines.add("🚨 URGENT BLOOD REQUIRED");
        lines.add("Patient: " + b.patientName() + ", " + b.patientAge() + " yrs, " + b.patientGender().json());
        lines.add("Blood group needed: " + b.bloodGroup().label() + " (" + b.units()
                + (b.units() > 1 ? " units)" : " unit)"));
        lines.add("Compatible donors: " + groups);
        if (b.hospitalName() != null && !b.hospitalName().isBlank()) {
            lines.add("Hospital: " + b.hospitalName());
        }
        if (b.extraMessage() != null && !b.extraMessage().isBlank()) {
            lines.add(b.extraMessage().trim());
        }
        lines.add("Reply YES only if you can donate today. Sent via RaktKhoj.");
        return String.join("\n", lines);
    }
}
