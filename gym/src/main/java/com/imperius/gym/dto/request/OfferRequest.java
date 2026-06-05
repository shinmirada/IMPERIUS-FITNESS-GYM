package com.imperius.gym.dto.request;

import jakarta.validation.constraints.*;
import lombok.Data;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
public class OfferRequest {
    @NotBlank(message = "El ID del producto es requerido")
    private String productId;

    @NotNull
    @DecimalMin(value = "0.01")
    private BigDecimal currentPrice;

    @NotNull
    @Min(value = 1) @Max(value = 99)
    private Integer discountPercentage;

    @NotNull(message = "La fecha de inicio es requerida")
    private LocalDateTime startDate;

    @NotNull(message = "La fecha de fin es requerida")
    private LocalDateTime endDate;

    private String title;
    private String description;
}
