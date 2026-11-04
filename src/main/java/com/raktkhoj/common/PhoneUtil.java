package com.raktkhoj.common;

import java.util.regex.Pattern;
import org.springframework.http.HttpStatus;

public final class PhoneUtil {
    private static final Pattern MOBILE = Pattern.compile("[6-9]\\d{9}");

    private PhoneUtil() {}

    /** Accepts 9876543210, +91 98765 43210, 919876543210; returns +919876543210. */
    public static String normalize(String raw) {
        String digits = raw == null ? "" : raw.replaceAll("\\D", "");
        if (digits.length() == 12 && digits.startsWith("91")) {
            digits = digits.substring(2);
        }
        if (!MOBILE.matcher(digits).matches()) {
            throw new ApiException(HttpStatus.UNPROCESSABLE_ENTITY, "Enter a valid 10-digit Indian mobile number");
        }
        return "+91" + digits;
    }
}
