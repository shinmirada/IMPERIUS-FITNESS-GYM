package com.imperius.gym.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

@Data @Builder @NoArgsConstructor @AllArgsConstructor
public class CartResponse {
    private List<CartItemResponse> items;
    private BigDecimal total;
    private Integer itemCount;

    @Data @Builder @NoArgsConstructor @AllArgsConstructor
    public static class CartItemResponse {
        private Long id;
        private String productId;
        private String productName;
        private String productImage;
        private String productCategory;
        private Integer quantity;
        private BigDecimal priceAtTime;
        private BigDecimal originalPriceAtTime;
        private BigDecimal subtotal;
        private LocalDateTime addedAt;
    }
}
