package com.imperius.gym.dto.request;

import jakarta.validation.constraints.*;
import lombok.Data;

@Data
public class CartItemRequest {
    @NotBlank(message = "El ID del producto es requerido")
    private String productId;

    @NotNull
    @Min(value = 1, message = "La cantidad mínima es 1")
    @Max(value = 99, message = "La cantidad máxima es 99")
    private Integer quantity;
}
