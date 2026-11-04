package com.raktkhoj.common;

import com.raktkhoj.domain.Gender;
import java.time.LocalDate;

/** Typical Indian guideline: 3 months for men, 4 months for women. */
public final class Eligibility {
    private Eligibility() {}

    public static int cooldownDays(Gender gender) {
        return gender == Gender.MALE ? 90 : 120;
    }

    /** null means "no previous donation recorded, eligible now". */
    public static LocalDate nextEligibleDate(Gender gender, LocalDate lastDonation) {
        return lastDonation == null ? null : lastDonation.plusDays(cooldownDays(gender));
    }

    public static boolean isEligible(Gender gender, LocalDate lastDonation, LocalDate today) {
        LocalDate next = nextEligibleDate(gender, lastDonation);
        return next == null || !today.isBefore(next);
    }
}
