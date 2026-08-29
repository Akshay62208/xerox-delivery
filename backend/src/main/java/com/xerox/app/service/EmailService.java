package com.xerox.app.service;

import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.charset.StandardCharsets;
import java.util.Base64;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class EmailService {

    @Value("${mailjet.api-key}")
    private String apiKey;

    @Value("${mailjet.secret-key}")
    private String secretKey;

    @Value("${mailjet.from-email}")
    private String fromEmail;

    private final ObjectMapper objectMapper;

    public void sendVerificationOtp(String toEmail, String otp) {

        try {
            Map<String, Object> from = Map.of(
                    "Email", fromEmail,
                    "Name", "XeroxGo");

            Map<String, Object> to = Map.of(
                    "Email", toEmail);

            Map<String, Object> message = new HashMap<>();
            message.put("From", from);
            message.put("To", List.of(to));
            message.put("Subject", "XeroxGo - Email Verification OTP");
            message.put(
                    "TextPart",
                    "Hello,\n\n" +
                            "Your XeroxGo email verification OTP is:\n\n" +
                            otp + "\n\n" +
                            "This OTP is valid for 5 minutes.\n\n" +
                            "If you did not request this verification, please ignore this email.\n\n" +
                            "Thank you,\n" +
                            "XeroxGo");

            Map<String, Object> body = Map.of(
                    "Messages", List.of(message));

            String json = objectMapper.writeValueAsString(body);

            String credentials = apiKey + ":" + secretKey;
            String encodedCredentials = Base64.getEncoder()
                    .encodeToString(credentials.getBytes(StandardCharsets.UTF_8));

            HttpRequest request = HttpRequest.newBuilder()
                    .uri(URI.create("https://api.mailjet.com/v3.1/send"))
                    .header("Content-Type", "application/json")
                    .header("Authorization", "Basic " + encodedCredentials)
                    .POST(HttpRequest.BodyPublishers.ofString(json))
                    .build();

            HttpClient client = HttpClient.newHttpClient();

            HttpResponse<String> response = client.send(request, HttpResponse.BodyHandlers.ofString());

            if (response.statusCode() < 200 || response.statusCode() >= 300) {
                throw new RuntimeException(
                        "Mailjet email failed. HTTP "
                                + response.statusCode()
                                + ": "
                                + response.body());
            }

            System.out.println("Verification email sent through Mailjet.");

        } catch (Exception e) {
            throw new RuntimeException(
                    "Failed to send verification email: " + e.getMessage(),
                    e);
        }
    }
}