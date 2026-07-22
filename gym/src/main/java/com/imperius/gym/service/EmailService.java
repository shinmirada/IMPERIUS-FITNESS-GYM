package com.imperius.gym.service;

import jakarta.mail.MessagingException;
import jakarta.mail.internet.MimeMessage;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class EmailService {

    private final JavaMailSender mailSender;

    @Value("${spring.mail.username}")
    private String fromEmail;

    public void sendPasswordRecoveryEmail(String toEmail, String code) {
        try {
            MimeMessage message = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");

            helper.setFrom(fromEmail);
            helper.setTo(toEmail);
            helper.setSubject("Código de Recuperación de Contraseña - Imperius Fitness Gym");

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

            helper.setText(htmlContent, true);

            System.out.println("INTENTO DE RECUPERACIÓN - Código generado para " + toEmail + ": " + code);

            mailSender.send(message);

            System.out.println("Correo de recuperación enviado exitosamente a: " + toEmail);

        } catch (Exception e) {
            System.err.println("Error al enviar el correo de recuperación a " + toEmail + ": " + e.getMessage());
            // No bloqueamos el flujo si el correo falla en este ejemplo, 
            // pero para producción podrías lanzar una excepción personalizada.
        }
    }
}
