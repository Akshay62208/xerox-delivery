package com.xerox.app.dto;

import com.xerox.app.enums.Role;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import lombok.Data;

public class AuthDtos {

    @Data
    public static class RegisterRequest {
        @NotBlank
        private String name;

        @NotBlank
        @Email
        private String email;

        @NotBlank
        private String password;

        @NotBlank
        private String phone;

        // Defaults to CUSTOMER if not supplied; ADMIN should be seeded, not
        // self-registered in prod
        private Role role;

        private String shopName; // only for SHOP role
        private String address;
    }

    @Data
    public static class EmailOtpRequest {

        @NotBlank
        @Email
        private String email;
    }

    @Data
    public static class VerifyEmailOtpRequest {

        @NotBlank
        @Email
        private String email;

        @NotBlank
        private String otp;
    }

    @Data
    public static class ForgotPasswordRequest {

        @NotBlank
        @Email
        private String email;
    }

    @Data
    public static class VerifyResetOtpRequest {

        @NotBlank
        @Email
        private String email;

        @NotBlank
        private String otp;
    }

    @Data
    public static class ResetPasswordRequest {

        @NotBlank
        @Email
        private String email;

        @NotBlank
        private String newPassword;
    }

    @Data
    public static class LoginRequest {
        @NotBlank
        @Email
        private String email;

        @NotBlank
        private String password;
    }

    @Data
    public static class AuthResponse {
        private String token;
        private Long userId;
        private String name;
        private String email;
        private Role role;

        public AuthResponse(String token, Long userId, String name, String email, Role role) {
            this.token = token;
            this.userId = userId;
            this.name = name;
            this.email = email;
            this.role = role;
        }
    }
}
