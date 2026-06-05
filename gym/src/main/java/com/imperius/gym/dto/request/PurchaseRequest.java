package com.imperius.gym.dto.request;

import jakarta.validation.constraints.NotEmpty;
import lombok.Data;
import java.util.List;

@Data
public class PurchaseRequest {
    @NotEmpty(message = "La lista de ítems no puede estar vacía")
    private List<PurchaseItemRequest> items;

    private String paymentMethod;

    @Data
    public static class PurchaseItemRequest {
        private String productId;
        private Integer quantity;
    }
}
