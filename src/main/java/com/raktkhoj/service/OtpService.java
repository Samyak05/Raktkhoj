package com.raktkhoj.service;

import com.raktkhoj.common.ApiException;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.SecureRandom;
import java.time.Instant;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;

/** DEMO ONLY: in-memory OTP store. Production: Redis with TTL + a real SMS provider (MSG91 / Firebase). */
@Service
public class OtpService {
    private static final class Entry {
        final String otp;
        final Instant expires;
        int tries = 0;

        Entry(String otp, Instant expires) {
            this.otp = otp;
            this.expires = expires;
        }
    }

    private final Map<String, Entry> store = new ConcurrentHashMap<>();
    private final SecureRandom random = new SecureRandom();

    @Value("${raktkhoj.otp-ttl-seconds:300}")
    private long ttlSeconds;

    @Value("${raktkhoj.otp-max-attempts:5}")
    private int maxAttempts;

    public String issue(String phone) {
        String otp = String.valueOf(100000 + random.nextInt(900000));
        store.put(phone, new Entry(otp, Instant.now().plusSeconds(ttlSeconds)));
        return otp;
    }

    public void verify(String phone, String otp) {
        Entry e = store.get(phone);
        if (e == null || e.expires.isBefore(Instant.now())) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "OTP expired. Request a new one");
        }
        synchronized (e) {
            e.tries++;
            if (e.tries > maxAttempts) {
                store.remove(phone);
                throw new ApiException(HttpStatus.TOO_MANY_REQUESTS, "Too many attempts. Request a new OTP");
            }
            boolean ok = MessageDigest.isEqual(e.otp.getBytes(StandardCharsets.UTF_8),
                    otp.getBytes(StandardCharsets.UTF_8));
            if (!ok) {
                throw new ApiException(HttpStatus.BAD_REQUEST, "Incorrect OTP");
            }
        }
        store.remove(phone);
    }
}
