package com.raktkhoj.domain;

import com.fasterxml.jackson.annotation.JsonCreator;
import com.fasterxml.jackson.annotation.JsonValue;
import java.util.List;

public enum BloodGroup {
    A_POS("A+"), A_NEG("A-"), B_POS("B+"), B_NEG("B-"),
    AB_POS("AB+"), AB_NEG("AB-"), O_POS("O+"), O_NEG("O-");

    private final String label;

    BloodGroup(String label) {
        this.label = label;
    }

    @JsonValue
    public String label() {
        return label;
    }

    /** Also accepts "B " because an unencoded "+" in a URL query arrives as a space. */
    @JsonCreator
    public static BloodGroup fromLabel(String raw) {
        String s = raw == null ? "" : raw.trim().replace(' ', '+').toUpperCase();
        for (BloodGroup g : values()) {
            if (g.label.equals(s)) {
                return g;
            }
        }
        throw new IllegalArgumentException("Unknown blood group: " + raw);
    }

    /** Donor groups that can give blood to a patient of THIS group. */
    public List<BloodGroup> compatibleDonors() {
        return switch (this) {
            case O_NEG -> List.of(O_NEG);
            case O_POS -> List.of(O_POS, O_NEG);
            case A_NEG -> List.of(A_NEG, O_NEG);
            case A_POS -> List.of(A_POS, A_NEG, O_POS, O_NEG);
            case B_NEG -> List.of(B_NEG, O_NEG);
            case B_POS -> List.of(B_POS, B_NEG, O_POS, O_NEG);
            case AB_NEG -> List.of(AB_NEG, A_NEG, B_NEG, O_NEG);
            case AB_POS -> List.of(values());
        };
    }
}
