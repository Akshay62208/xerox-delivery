package com.xerox.app.service;

import com.xerox.app.entity.VerificationOtp;
import com.xerox.app.repository.VerificationOtpRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.Random;

@Service
@RequiredArgsConstructor
public class VerificationOtpService {

    private final VerificationOtpRepository otpRepository;

    private final Random random = new Random();

    public String generateOtp() {
        return String.format("%06d", random.nextInt(1_000_000));
    }

    public VerificationOtp createOtp(String target, String purpose) {

        // Invalidate previous OTPs for the same target/purpose
        otpRepository
                .findTopByTargetAndPurposeAndUsedFalseOrderByCreatedAtDesc(
                        target,
                        purpose)
                .ifPresent(oldOtp -> {
                    oldOtp.setUsed(true);
                    otpRepository.save(oldOtp);
                });

        String otp = generateOtp();

        VerificationOtp verificationOtp = VerificationOtp.builder()
                .target(target)
                .otp(otp)
                .purpose(purpose)
                .expiresAt(LocalDateTime.now().plusMinutes(5))
                .used(false)
                .build();

        return otpRepository.save(verificationOtp);
    }

    public boolean verifyOtp(String target, String purpose, String otp) {

        VerificationOtp verificationOtp = otpRepository
                .findTopByTargetAndPurposeAndUsedFalseOrderByCreatedAtDesc(
                        target,
                        purpose)
                .orElseThrow(() -> new IllegalArgumentException("OTP not found or already used."));

        if (verificationOtp.getExpiresAt().isBefore(LocalDateTime.now())) {
            throw new IllegalArgumentException("OTP has expired.");
        }

        if (!verificationOtp.getOtp().equals(otp)) {
            throw new IllegalArgumentException("Invalid OTP.");
        }

        verificationOtp.setUsed(true);
        verificationOtp.setVerifiedAt(LocalDateTime.now());

        otpRepository.save(verificationOtp);

        return true;
    }
}