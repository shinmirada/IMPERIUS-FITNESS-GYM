package com.imperius.gym.service;

import com.imperius.gym.dto.request.UpdateProfileRequest;
import com.imperius.gym.dto.response.UserResponse;
import com.imperius.gym.entity.User;
import com.imperius.gym.exception.DuplicateResourceException;
import com.imperius.gym.exception.ResourceNotFoundException;
import com.imperius.gym.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class UserService {

    private final UserRepository userRepository;

    /* ─── GET perfil ────────────────────────────────── */
    @Transactional(readOnly = true)
    public UserResponse getProfile(String email) {
        User user = getUser(email);
        return toResponse(user);
    }

    /* ─── UPDATE perfil ─────────────────────────────── */
    @Transactional
    public UserResponse updateProfile(String email, UpdateProfileRequest req) {
        User user = getUser(email);

        // Validar que el nuevo número de documento no lo use otro usuario
        if (!user.getDocumentNumber().equals(req.getDocumentNumber())
                && userRepository.existsByDocumentNumber(req.getDocumentNumber())) {
            throw new DuplicateResourceException(
                    "El número de documento ya está registrado por otro usuario");
        }

        user.setName(req.getName());
        user.setLastName(req.getLastName());
        user.setDocumentType(req.getDocumentType());
        user.setDocumentNumber(req.getDocumentNumber());

        return toResponse(userRepository.save(user));
    }

    /* ─── Admin Users Management ────────────────────── */
    @Transactional(readOnly = true)
    public List<UserResponse> getAllUsers() {
        return userRepository.findAll().stream()
                .map(this::toResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public UserResponse getUserById(Long id) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Usuario no encontrado con ID: " + id));
        return toResponse(user);
    }

    @Transactional
    public void deleteUser(Long id) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Usuario no encontrado con ID: " + id));
        userRepository.delete(user);
    }

    /* ─── Helper ─────────────────────────────────────── */
    private User getUser(String email) {
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("Usuario no encontrado"));
    }

    private UserResponse toResponse(User user) {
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
