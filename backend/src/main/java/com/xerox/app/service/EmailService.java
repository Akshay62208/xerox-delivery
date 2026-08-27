package com.xerox.app.service;

import com.resend.Resend;
import com.resend.core.exception.ResendException;
import com.resend.services.emails.model.CreateEmailOptions;
import com.resend.services.emails.model.CreateEmailResponse;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

@Service
public class EmailService {

    @Value("${resend.api-key}")
    private String resendApiKey;

    @Value("${resend.from-email}")
    private String fromEmail;

    public void sendVerificationOtp(String toEmail, String otp) {

        Resend resend = new Resend(resendApiKey);

        CreateEmailOptions params = CreateEmailOptions.builder()
                .from(fromEmail)
                .to(toEmail)
                .subject("XeroxGo - Email Verification OTP")
                .text(
                        "Hello,\n\n" +
                                "Your XeroxGo email verification OTP is:\n\n" +
                                otp + "\n\n" +
                                "This OTP is valid for 5 minutes.\n\n" +
                                "If you did not request this verification, please ignore this email.\n\n" +
                                "Thank you,\n" +
                                "XeroxGo")
                .build();

        try {
            CreateEmailResponse response = resend.emails().send(params);

            System.out.println("Verification email sent. ID: " + response.getId());

        } catch (ResendException e) {
            throw new RuntimeException(
                    "Failed to send verification email: " + e.getMessage(),
                    e);
        }
    }
}