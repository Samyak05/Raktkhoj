package com.raktkhoj.service;

import com.raktkhoj.common.PhoneUtil;
import com.raktkhoj.domain.User;
import com.raktkhoj.dto.Dtos.OtpSent;
import com.raktkhoj.dto.Dtos.OtpVerify;
import com.raktkhoj.dto.Dtos.TokenOut;
import com.raktkhoj.repository.DonorRepository;
import com.raktkhoj.repository.UserRepository;
import com.raktkhoj.security.JwtService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
@Slf4j
public class AuthService {
    private final OtpService otpService;
    private final JwtService jwt;
    private final UserRepository users;
    private final DonorRepository donors;

    @Value("${raktkhoj.dev-mode:false}")
    private boolean devMode;

    public OtpSent requestOtp(String rawPhone) {
        String phone = PhoneUtil.normalize(rawPhone);
        String otp = otpService.issue(phone);
        log.info("[sms] OTP for {}: {}", phone, otp); // replace with an SMS provider call
        return new OtpSent("OTP sent", devMode ? otp : null);
    }

    public TokenOut verifyOtp(OtpVerify body) {
        String phone = PhoneUtil.normalize(body.phone());
        otpService.verify(phone, body.otp());
        User user = users.findByPhone(phone).orElseGet(() -> users.save(new User(phone)));
        boolean hasProfile = donors.existsByUserId(user.getId());
        return new TokenOut(jwt.create(user.getId()), "bearer", hasProfile);
    }
}
