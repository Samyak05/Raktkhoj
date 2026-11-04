package com.raktkhoj.domain;

import com.fasterxml.jackson.annotation.JsonValue;

/** Declaration order is the display order on the requester's screen. */
public enum ResponseStatus {
    ACCEPTED, NOTIFIED, DECLINED, INELIGIBLE;

    @JsonValue
    public String json() {
        return name().toLowerCase();
    }
}
