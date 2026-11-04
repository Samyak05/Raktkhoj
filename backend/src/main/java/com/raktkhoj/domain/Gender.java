package com.raktkhoj.domain;

import com.fasterxml.jackson.annotation.JsonCreator;
import com.fasterxml.jackson.annotation.JsonValue;

public enum Gender {
    MALE, FEMALE, OTHER;

    @JsonValue
    public String json() {
        return name().toLowerCase();
    }

    @JsonCreator
    public static Gender fromJson(String raw) {
        return Gender.valueOf(raw.trim().toUpperCase());
    }
}
