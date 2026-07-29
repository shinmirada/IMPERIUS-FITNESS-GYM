package com.imperius.gym.service;

import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class EmailService {

    @Value("${spring.mail.api-key}")
    private String apiKey;

    @Value("${spring.mail.sender}")
    private String fromEmail;

    public void sendPasswordRecoveryEmail(String toEmail, String code) {
        try {
            String htmlContent = "<div style='font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;'>" +
                    "<h2 style='color: #d4af37;'>Recuperación de Contraseña</h2>" +
                    "<p>Hola,</p>" +
                    "<p>Has solicitado recuperar tu contraseña. Usa el siguiente código de verificación de 6 dígitos para completar el proceso:</p>" +
                    "<div style='background-color: #f4f4f4; padding: 20px; text-align: center; font-size: 24px; font-weight: bold; letter-spacing: 5px; border-radius: 8px; margin: 20px 0;'>" +
                    code +
                    "</div>" +
                    "<p>Si no has solicitado este cambio, puedes ignorar este correo.</p>" +
                    "<p>Saludos,<br><b>El equipo de Imperius Fitness Gym</b></p>" +
                    "</div>";

            System.out.println("INTENTO DE RECUPERACIÓN - Código generado para " + toEmail + ": " + code);

            RestTemplate restTemplate = new RestTemplate();
            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_JSON);
            headers.set("api-key", apiKey);
            headers.set("accept", "application/json");

            Map<String, Object> sender = new HashMap<>();
            sender.put("email", fromEmail);
            sender.put("name", "Imperius Fitness Gym");

            Map<String, Object> to = new HashMap<>();
            to.put("email", toEmail);

            Map<String, Object> requestBody = new HashMap<>();
            requestBody.put("sender", sender);
            requestBody.put("to", List.of(to));
            requestBody.put("subject", "Código de Recuperación de Contraseña - Imperius Fitness Gym");
            requestBody.put("htmlContent", htmlContent);

            HttpEntity<Map<String, Object>> request = new HttpEntity<>(requestBody, headers);

            ResponseEntity<String> response = restTemplate.postForEntity(
                    "https://api.brevo.com/v3/smtp/email",
                    request,
                    String.class
            );

            if (response.getStatusCode().is2xxSuccessful()) {
                System.out.println("Correo de recuperación enviado exitosamente a: " + toEmail);
            } else {
                System.err.println("Error al enviar correo (API Brevo). Código HTTP: " + response.getStatusCode());
            }

        } catch (Exception e) {
            System.err.println("Error al enviar el correo de recuperación a " + toEmail + ": " + e.getMessage());
        }
    }
}
