package com.imperius.gym.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Data;

@Data
public class ReplyRequest {
    @NotBlank(message = "El comentario es requerido")
    @Size(min = 5, max = 500)
    private String comment;
}
