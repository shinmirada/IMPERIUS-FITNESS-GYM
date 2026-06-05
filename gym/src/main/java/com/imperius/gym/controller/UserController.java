package com.imperius.gym.controller;

import com.imperius.gym.dto.request.UpdateProfileRequest;
import com.imperius.gym.dto.response.ApiResponse;
import com.imperius.gym.dto.response.UserResponse;
import com.imperius.gym.service.UserService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/users")
@RequiredArgsConstructor
public class UserController {

    private final UserService userService;

    /**
     * GET /api/users/me
     * Retorna el perfil del usuario autenticado.
     */
    @GetMapping("/me")
    public ResponseEntity<ApiResponse<UserResponse>> getProfile(
            @AuthenticationPrincipal UserDetails principal) {
        UserResponse response = userService.getProfile(principal.getUsername());
        return ResponseEntity.ok(ApiResponse.ok(response));
    }

    /**
     * PUT /api/users/me
     * Actualiza los datos personales del usuario autenticado.
     */
    @PutMapping("/me")
    public ResponseEntity<ApiResponse<UserResponse>> updateProfile(
            @AuthenticationPrincipal UserDetails principal,
            @Valid @RequestBody UpdateProfileRequest req) {
        UserResponse response = userService.updateProfile(principal.getUsername(), req);
        return ResponseEntity.ok(ApiResponse.ok("Perfil actualizado exitosamente", response));
    }
}
