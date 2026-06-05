package com.imperius.gym.dto.request;

import jakarta.validation.constraints.*;
import lombok.Data;

@Data
public class RecoverPasswordRequest {
    @NotBlank
    @Email
    private String email;

    @NotBlank
    private String securityAnswer;

    @NotBlank
    @Size(min = 6, max = 100)
    private String newPassword;
}
