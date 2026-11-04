package com.raktkhoj.common;

import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;

public final class Links {
    private Links() {}

    public static String whatsapp(String phone, String text) {
        String base = "https://wa.me/" + phone.replace("+", "");
        if (text == null || text.isBlank()) {
            return base;
        }
        return base + "?text=" + URLEncoder.encode(text, StandardCharsets.UTF_8).replace("+", "%20");
    }
}
