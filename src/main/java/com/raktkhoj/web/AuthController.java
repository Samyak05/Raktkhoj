package com.raktkhoj.web;

import com.raktkhoj.dto.Dtos.OtpRequest;
import com.raktkhoj.dto.Dtos.OtpSent;
import com.raktkhoj.dto.Dtos.OtpVerify;
import com.raktkhoj.dto.Dtos.TokenOut;
import com.raktkhoj.service.AuthService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/auth")
@RequiredArgsConstructor
public class AuthController {
    private final AuthService auth;

    @PostMapping("/request-otp")
    public OtpSent requestOtp(@Valid @RequestBody OtpRequest body) {
        return auth.requestOtp(body.phone());
    }

    @PostMapping("/verify-otp")
    public TokenOut verifyOtp(@Valid @RequestBody OtpVerify body) {
        return auth.verifyOtp(body);
    }
}
