package com.xerox.app.controller;

import com.xerox.app.dto.AuthDtos.AuthResponse;
import com.xerox.app.dto.AuthDtos.EmailOtpRequest;
import com.xerox.app.dto.AuthDtos.LoginRequest;
import com.xerox.app.dto.AuthDtos.RegisterRequest;
import com.xerox.app.dto.AuthDtos.VerifyEmailOtpRequest;
import com.xerox.app.service.AuthService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class AuthController {

    private final AuthService authService;

    @PostMapping("/send-email-otp")
    public ResponseEntity<String> sendEmailOtp(
            @Valid @RequestBody EmailOtpRequest request) {

        authService.sendEmailOtp(request.getEmail());

        return ResponseEntity.ok("OTP sent successfully.");
    }

    @PostMapping("/verify-email-otp")
    public ResponseEntity<String> verifyEmailOtp(
            @Valid @RequestBody VerifyEmailOtpRequest request) {

        authService.verifyEmailOtp(
                request.getEmail(),
                request.getOtp());

        return ResponseEntity.ok("Email verified successfully.");
    }

    @PostMapping("/register")
    public ResponseEntity<AuthResponse> register(
            @Valid @RequestBody RegisterRequest request) {

        return ResponseEntity.ok(authService.register(request));
    }

    @PostMapping("/login")
    public ResponseEntity<AuthResponse> login(
            @Valid @RequestBody LoginRequest request) {

        return ResponseEntity.ok(authService.login(request));
    }
}