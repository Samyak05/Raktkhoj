package com.raktkhoj.domain;

import com.fasterxml.jackson.annotation.JsonValue;

public enum RequestStatus {
    OPEN, FULFILLED;

    @JsonValue
    public String json() {
        return name().toLowerCase();
    }
}
