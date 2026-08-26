package com.xerox.app.repository;

import com.xerox.app.entity.VerificationOtp;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface VerificationOtpRepository extends JpaRepository<VerificationOtp, Long> {

    Optional<VerificationOtp> findTopByTargetAndPurposeAndUsedFalseOrderByCreatedAtDesc(
            String target,
            String purpose);

    Optional<VerificationOtp> findTopByTargetAndPurposeAndVerifiedAtNotNullOrderByCreatedAtDesc(
            String target,
            String purpose);
}