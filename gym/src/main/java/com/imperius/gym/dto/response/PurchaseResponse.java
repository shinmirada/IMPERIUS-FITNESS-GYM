package com.imperius.gym.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

@Data @Builder @NoArgsConstructor @AllArgsConstructor
public class PurchaseResponse {
    private Long id;
    private BigDecimal total;
    private String status;
    private String paymentMethod;
    private LocalDateTime createdAt;
    private List<PurchaseItemResponse> items;
    private String userEmail;
    private String userName;

    @Data @Builder @NoArgsConstructor @AllArgsConstructor
    public static class PurchaseItemResponse {
        private String productId;
        private String productName;
        private Integer quantity;
        private BigDecimal unitPrice;
        private BigDecimal originalPrice;
        private BigDecimal subtotal;
    }
}
