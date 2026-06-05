package com.imperius.gym.service;

import com.imperius.gym.dto.request.*;
import com.imperius.gym.dto.response.AuthResponse;
import com.imperius.gym.dto.response.UserResponse;
import com.imperius.gym.entity.RefreshToken;
import com.imperius.gym.entity.User;
import com.imperius.gym.exception.DuplicateResourceException;
import com.imperius.gym.exception.InvalidTokenException;
import com.imperius.gym.exception.ResourceNotFoundException;
import com.imperius.gym.repository.RefreshTokenRepository;
import com.imperius.gym.repository.UserRepository;
import com.imperius.gym.security.JwtTokenProvider;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final UserRepository userRepository;
    private final RefreshTokenRepository refreshTokenRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtTokenProvider jwtTokenProvider;
    private final EmailService emailService;

    @Value("${security.jwt.refresh-token-expiration}")
    private long refreshTokenExpiration;

    /* ─── REGISTER ──────────────────────────────────────── */
    @Transactional
    public AuthResponse register(RegisterRequest req) {
        if (userRepository.existsByEmail(req.getEmail())) {
            throw new DuplicateResourceException("El email ya está registrado: " + req.getEmail());
        }
        if (userRepository.existsByDocumentNumber(req.getDocumentNumber())) {
            throw new DuplicateResourceException("El número de documento ya está registrado");
        }

        User user = User.builder()
                .name(req.getName())
                .lastName(req.getLastName())
                .documentType(req.getDocumentType())
                .documentNumber(req.getDocumentNumber())
                .email(req.getEmail())
                .password(passwordEncoder.encode(req.getPassword()))
                .role(User.Role.USER)
                .securityQuestion(req.getSecurityQuestion())
                .securityAnswer(req.getSecurityAnswer() != null
                        ? req.getSecurityAnswer().toLowerCase().trim()
                        : null)
                .build();

        userRepository.save(user);
        return buildAuthResponse(user);
    }

    /* ─── LOGIN ─────────────────────────────────────────── */
    @Transactional
    public AuthResponse login(LoginRequest req) {
        User user = userRepository.findByEmail(req.getEmail())
                .orElseThrow(() -> new BadCredentialsException("Credenciales inválidas"));

        if (!passwordEncoder.matches(req.getPassword(), user.getPassword())) {
            throw new BadCredentialsException("Credenciales inválidas");
        }

        return buildAuthResponse(user);
    }

    /* ─── REFRESH TOKEN ─────────────────────────────────── */
    @Transactional
    public AuthResponse refresh(RefreshTokenRequest req) {
        RefreshToken stored = refreshTokenRepository.findByToken(req.getRefreshToken())
                .orElseThrow(() -> new InvalidTokenException("Refresh token inválido"));

        if (stored.isExpired()) {
            refreshTokenRepository.delete(stored);
            throw new InvalidTokenException("Refresh token expirado. Inicia sesión nuevamente.");
        }

        User user = stored.getUser();
        // Rotar el refresh token
        stored.setToken(UUID.randomUUID().toString());
        stored.setExpiresAt(LocalDateTime.now().plusSeconds(refreshTokenExpiration / 1000));
        refreshTokenRepository.save(stored);

        String accessToken = jwtTokenProvider.generateAccessToken(user.getEmail(), user.getRole().name());

        return AuthResponse.builder()
                .accessToken(accessToken)
                .refreshToken(stored.getToken())
                .user(toUserResponse(user))
                .build();
    }

    /* ─── LOGOUT ─────────────────────────────────────────── */
    @Transactional
    public void logout(String email) {
        userRepository.findByEmail(email).ifPresent(refreshTokenRepository::deleteByUser);
    }

    /* ─── CHANGE PASSWORD ────────────────────────────────── */
    @Transactional
    public void changePassword(String email, ChangePasswordRequest req) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("Usuario no encontrado"));

        if (!passwordEncoder.matches(req.getCurrentPassword(), user.getPassword())) {
            throw new BadCredentialsException("Contraseña actual incorrecta");
        }

        user.setPassword(passwordEncoder.encode(req.getNewPassword()));
        userRepository.save(user);
    }

    /* ─── RECOVER PASSWORD (LEGACY) ──────────────────────── */
    @Transactional
    public void recoverPassword(RecoverPasswordRequest req) {
        User user = userRepository.findByEmail(req.getEmail())
                .orElseThrow(() -> new ResourceNotFoundException("Usuario no encontrado"));

        String answer = req.getSecurityAnswer().toLowerCase().trim();
        if (user.getSecurityAnswer() == null || !user.getSecurityAnswer().equals(answer)) {
            throw new BadCredentialsException("Respuesta de seguridad incorrecta");
        }

        user.setPassword(passwordEncoder.encode(req.getNewPassword()));
        userRepository.save(user);
    }

    /* ─── FORGOT PASSWORD (EMAIL CODE) ───────────────────── */
    @Transactional
    public void forgotPassword(ForgotPasswordRequest req) {
        User user = userRepository.findByEmail(req.getEmail())
                .orElseThrow(() -> new ResourceNotFoundException("No existe una cuenta con este email"));
        
        // Generar código aleatorio de 6 dígitos
        String code = String.format("%06d", new java.util.Random().nextInt(999999));
        
        user.setResetPasswordCode(code);
        user.setResetPasswordExpiresAt(LocalDateTime.now().plusMinutes(15)); // Expira en 15 minutos
        userRepository.save(user);

        // Enviar el correo
        emailService.sendPasswordRecoveryEmail(user.getEmail(), code);
    }

    /* ─── RESET PASSWORD (VERIFY CODE) ───────────────────── */
    @Transactional
    public void resetPassword(ResetPasswordRequest req) {
        User user = userRepository.findByEmail(req.getEmail())
                .orElseThrow(() -> new ResourceNotFoundException("Usuario no encontrado"));

        // Verificamos el código
        if (user.getResetPasswordCode() == null || !user.getResetPasswordCode().equals(req.getCode())) {
            throw new BadCredentialsException("Código incorrecto");
        }
        
        if (user.getResetPasswordExpiresAt() == null || user.getResetPasswordExpiresAt().isBefore(LocalDateTime.now())) {
            throw new BadCredentialsException("El código ha expirado. Por favor, solicita uno nuevo.");
        }

        user.setPassword(passwordEncoder.encode(req.getNewPassword()));
        user.setResetPasswordCode(null);
        user.setResetPasswordExpiresAt(null);
        userRepository.save(user);
    }

    /* ─── Helpers ─────────────────────────────────────────── */
    private AuthResponse buildAuthResponse(User user) {
        String accessToken = jwtTokenProvider.generateAccessToken(user.getEmail(), user.getRole().name());
        String refreshToken = createOrRenewRefreshToken(user);

        return AuthResponse.builder()
                .accessToken(accessToken)
                .refreshToken(refreshToken)
                .user(toUserResponse(user))
                .build();
    }

    private String createOrRenewRefreshToken(User user) {
        RefreshToken rt = refreshTokenRepository.findByUser(user)
                .orElseGet(() -> RefreshToken.builder().user(user).build());

        rt.setToken(UUID.randomUUID().toString());
        rt.setExpiresAt(LocalDateTime.now().plusSeconds(refreshTokenExpiration / 1000));
        refreshTokenRepository.save(rt);
        return rt.getToken();
    }

    private UserResponse toUserResponse(User user) {
        return UserResponse.builder()
                .id(user.getId())
                .name(user.getName())
                .lastName(user.getLastName())
                .email(user.getEmail())
                .documentType(user.getDocumentType())
                .documentNumber(user.getDocumentNumber())
                .role(user.getRole().name())
                .createdAt(user.getCreatedAt())
                .build();
    }
}
