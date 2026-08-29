package com.xerox.app.service;

import com.xerox.app.dto.AuthDtos.AuthResponse;
import com.xerox.app.dto.AuthDtos.LoginRequest;
import com.xerox.app.dto.AuthDtos.RegisterRequest;
import com.xerox.app.entity.User;
import com.xerox.app.entity.VerificationOtp;
import com.xerox.app.enums.Role;
import com.xerox.app.repository.UserRepository;
import com.xerox.app.repository.VerificationOtpRepository;
import com.xerox.app.security.JwtUtil;
import lombok.RequiredArgsConstructor;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;

@Service
@RequiredArgsConstructor
public class AuthService {

        private static final String OTP_PURPOSE = "REGISTRATION_EMAIL";
        private static final String PASSWORD_RESET_PURPOSE = "PASSWORD_RESET";

        private final UserRepository userRepository;
        private final PasswordEncoder passwordEncoder;
        private final JwtUtil jwtUtil;
        private final AuthenticationManager authenticationManager;
        private final VerificationOtpService verificationOtpService;
        private final VerificationOtpRepository verificationOtpRepository;
        private final EmailService emailService;

        public void sendEmailOtp(String email) {

                email = email.trim().toLowerCase();

                if (userRepository.existsByEmail(email)) {
                        throw new IllegalArgumentException(
                                        "An account with this email already exists.");
                }

                VerificationOtp verificationOtp = verificationOtpService.createOtp(
                                email,
                                OTP_PURPOSE);

                emailService.sendVerificationOtp(
                                email,
                                verificationOtp.getOtp());
        }

        public void verifyEmailOtp(String email, String otp) {

                email = email.trim().toLowerCase();

                verificationOtpService.verifyOtp(
                                email,
                                OTP_PURPOSE,
                                otp);
        }

        public AuthResponse register(RegisterRequest request) {

                String email = request.getEmail()
                                .trim()
                                .toLowerCase();

                if (userRepository.existsByEmail(email)) {
                        throw new IllegalArgumentException(
                                        "An account with this email already exists.");
                }

                if (request.getRole() == Role.ADMIN) {
                        throw new IllegalArgumentException(
                                        "Admin accounts cannot be self-registered. Please use official administrator credentials.");
                }

                /*
                 * Find the OTP that was successfully verified
                 * for THIS exact email address.
                 */
                VerificationOtp verifiedOtp = verificationOtpRepository
                                .findTopByTargetAndPurposeAndVerifiedAtNotNullOrderByCreatedAtDesc(
                                                email,
                                                OTP_PURPOSE)
                                .orElseThrow(() -> new IllegalArgumentException(
                                                "Please verify your email before registering."));

                /*
                 * The verification is valid only for 5 minutes.
                 */
                if (verifiedOtp.getVerifiedAt()
                                .plusMinutes(5)
                                .isBefore(LocalDateTime.now())) {

                        throw new IllegalArgumentException(
                                        "Email verification has expired. Please request a new OTP.");
                }

                Role role = request.getRole() != null
                                ? request.getRole()
                                : Role.CUSTOMER;

                User user = User.builder()
                                .name(request.getName())
                                .email(email)
                                .password(passwordEncoder.encode(request.getPassword()))
                                .phone(request.getPhone())
                                .role(role)
                                .shopName(request.getShopName())
                                .address(request.getAddress())
                                .emailVerified(true)
                                .phoneVerified(false)
                                .build();

                user = userRepository.save(user);

                String token = jwtUtil.generateToken(
                                user.getEmail(),
                                user.getId(),
                                user.getRole().name());

                return new AuthResponse(
                                token,
                                user.getId(),
                                user.getName(),
                                user.getEmail(),
                                user.getRole());
        }

        public AuthResponse login(LoginRequest request) {

                authenticationManager.authenticate(
                                new UsernamePasswordAuthenticationToken(
                                                request.getEmail(),
                                                request.getPassword()));

                User user = userRepository.findByEmail(request.getEmail())
                                .orElseThrow(() -> new IllegalArgumentException(
                                                "Invalid email or password."));

                String token = jwtUtil.generateToken(
                                user.getEmail(),
                                user.getId(),
                                user.getRole().name());

                return new AuthResponse(
                                token,
                                user.getId(),
                                user.getName(),
                                user.getEmail(),
                                user.getRole());
        }

        public void forgotPassword(String email) {

                email = email.trim().toLowerCase();

                // Don't reveal whether an account exists
                if (!userRepository.existsByEmail(email)) {
                        return;
                }

                VerificationOtp verificationOtp = verificationOtpService.createOtp(
                                email,
                                PASSWORD_RESET_PURPOSE);

                emailService.sendVerificationOtp(
                                email,
                                verificationOtp.getOtp());
        }

        public void verifyResetOtp(String email, String otp) {

                email = email.trim().toLowerCase();

                verificationOtpService.verifyOtp(
                                email,
                                PASSWORD_RESET_PURPOSE,
                                otp);
        }

        public void resetPassword(
                        String email,
                        String newPassword) {

                email = email.trim().toLowerCase();

                VerificationOtp verifiedOtp = verificationOtpRepository
                                .findTopByTargetAndPurposeAndVerifiedAtNotNullOrderByCreatedAtDesc(
                                                email,
                                                PASSWORD_RESET_PURPOSE)
                                .orElseThrow(() -> new IllegalArgumentException(
                                                "Please verify the reset OTP first."));

                if (verifiedOtp.getVerifiedAt()
                                .plusMinutes(5)
                                .isBefore(LocalDateTime.now())) {

                        throw new IllegalArgumentException(
                                        "Password reset verification has expired. Please request a new OTP.");
                }

                User user = userRepository
                                .findByEmail(email)
                                .orElseThrow(() -> new IllegalArgumentException(
                                                "Account not found."));

                user.setPassword(
                                passwordEncoder.encode(newPassword));

                userRepository.save(user);

                // Prevent this verification from being reused
                verifiedOtp.setUsed(true);
                verificationOtpRepository.save(verifiedOtp);
        }
}