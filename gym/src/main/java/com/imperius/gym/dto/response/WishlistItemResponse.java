package com.imperius.gym.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data @Builder @NoArgsConstructor @AllArgsConstructor
public class WishlistItemResponse {
    private Long id;
    private String productId;
    private String productName;
    private String productImage;
    private String productCategory;
    private BigDecimal productPrice;
    private OfferResponse activeOffer;
    private LocalDateTime addedAt;
}
