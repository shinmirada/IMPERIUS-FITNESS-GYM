package com.imperius.gym.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.math.BigDecimal;
import java.util.List;

@Data @Builder @NoArgsConstructor @AllArgsConstructor
public class ProductResponse {
    private String id;
    private String name;
    private String category;
    private String subcategory;
    private BigDecimal price;
    private String image;
    private String description;
    private List<String> features;
    private boolean bestseller;
    private boolean active;
    private OfferResponse activeOffer; // null si no hay oferta activa
    private Double averageRating;
    private Long reviewCount;
}
