package com.imperius.gym.dto.request;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

import java.math.BigDecimal;
import java.util.List;

@Data
public class ProductRequest {
    @NotBlank(message = "El ID / SKU del producto es requerido")
    private String id;

    @NotBlank(message = "El nombre del producto es requerido")
    private String name;

    @NotBlank(message = "La categoría es requerida")
    private String category;

    private String subcategory;

    @NotNull(message = "El precio es requerido")
    @DecimalMin(value = "0.0", inclusive = false, message = "El precio debe ser mayor a 0")
    private BigDecimal price;

    private String image;

    private String description;

    private List<String> features;

    private boolean bestseller = false;

    private boolean active = true;
}
