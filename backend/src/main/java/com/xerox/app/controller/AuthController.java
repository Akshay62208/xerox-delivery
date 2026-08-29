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
import com.xerox.app.dto.AuthDtos.ForgotPasswordRequest;
import com.xerox.app.dto.AuthDtos.ResetPasswordRequest;
import com.xerox.app.dto.AuthDtos.VerifyResetOtpRequest;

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

    @PostMapping("/forgot-password")
    public ResponseEntity<String> forgotPassword(
            @Valid @RequestBody ForgotPasswordRequest request) {

        authService.forgotPassword(request.getEmail());

        return ResponseEntity.ok(
                "If an account exists with this email, a password reset OTP has been sent.");
    }

    @PostMapping("/verify-reset-otp")
    public ResponseEntity<String> verifyResetOtp(
            @Valid @RequestBody VerifyResetOtpRequest request) {

        authService.verifyResetOtp(
                request.getEmail(),
                request.getOtp());

        return ResponseEntity.ok(
                "OTP verified successfully.");
    }

    @PostMapping("/reset-password")
    public ResponseEntity<String> resetPassword(
            @Valid @RequestBody ResetPasswordRequest request) {

        authService.resetPassword(
                request.getEmail(),
                request.getNewPassword());

        return ResponseEntity.ok(
                "Password reset successfully.");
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