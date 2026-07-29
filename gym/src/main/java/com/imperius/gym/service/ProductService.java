package com.imperius.gym.service;

import com.imperius.gym.dto.request.ProductRequest;
import com.imperius.gym.dto.response.OfferResponse;
import com.imperius.gym.dto.response.ProductResponse;
import com.imperius.gym.entity.Offer;
import com.imperius.gym.entity.Product;
import com.imperius.gym.exception.DuplicateResourceException;
import com.imperius.gym.exception.ResourceNotFoundException;
import com.imperius.gym.repository.OfferRepository;
import com.imperius.gym.repository.ProductRepository;
import com.imperius.gym.repository.ReviewRepository;
import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class ProductService {

    private final ProductRepository productRepository;
    private final OfferRepository offerRepository;
    private final ReviewRepository reviewRepository;
    private final ObjectMapper objectMapper;

    @Transactional(readOnly = true)
    public List<ProductResponse> getAllProducts() {
        return productRepository.findByActiveTrue()
                .stream().map(this::toResponse).collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public List<ProductResponse> getAllAdminProducts() {
        return productRepository.findAll()
                .stream().map(this::toResponse).collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public List<ProductResponse> getFeaturedProducts() {
        return productRepository.findByBestsellerTrueAndActiveTrue()
                .stream().map(this::toResponse).collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public ProductResponse getById(String id) {
        Product p = productRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Producto no encontrado: " + id));
        return toResponse(p);
    }

    /* ─── ADMIN CRUD ──────────────────────────────────────── */

    @Transactional
    public ProductResponse createProduct(ProductRequest req) {
        if (productRepository.existsById(req.getId())) {
            throw new DuplicateResourceException("Ya existe un producto con el ID/SKU: " + req.getId());
        }

        Product p = Product.builder()
                .id(req.getId())
                .name(req.getName())
                .category(req.getCategory())
                .subcategory(req.getSubcategory())
                .price(req.getPrice())
                .image(req.getImage())
                .description(req.getDescription())
                .features(serializeFeatures(req.getFeatures()))
                .bestseller(req.isBestseller())
                .active(req.isActive())
                .build();

        return toResponse(productRepository.save(p));
    }

    @Transactional
    public ProductResponse updateProduct(String id, ProductRequest req) {
        Product p = productRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Producto no encontrado: " + id));

        p.setName(req.getName());
        p.setCategory(req.getCategory());
        p.setSubcategory(req.getSubcategory());
        p.setPrice(req.getPrice());
        p.setImage(req.getImage());
        p.setDescription(req.getDescription());
        p.setFeatures(serializeFeatures(req.getFeatures()));
        p.setBestseller(req.isBestseller());
        p.setActive(req.isActive());

        return toResponse(productRepository.save(p));
    }

    @Transactional
    public void deleteProduct(String id) {
        Product p = productRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Producto no encontrado: " + id));
        productRepository.delete(p);
    }


    /* ─── Mapper ──────────────────────────────────────────── */
    public ProductResponse toResponse(Product p) {
        // Offer activa
        OfferResponse offerResp = offerRepository.findByProductId(p.getId())
                .filter(Offer::isActive)
                .map(this::toOfferResponse)
                .orElse(null);

        // Rating
        Double avg = reviewRepository.findAverageRatingByProductId(p.getId());
        Long count = reviewRepository.countByProductId(p.getId());

        // Features (JSON array string → List)
        List<String> features = parseFeatures(p.getFeatures());

        return ProductResponse.builder()
                .id(p.getId())
                .name(p.getName())
                .category(p.getCategory())
                .subcategory(p.getSubcategory())
                .price(p.getPrice())
                .image(p.getImage())
                .description(p.getDescription())
                .features(features)
                .bestseller(p.isBestseller())
                .active(p.isActive())
                .activeOffer(offerResp)
                .averageRating(avg != null ? Math.round(avg * 10.0) / 10.0 : 0.0)
                .reviewCount(count != null ? count : 0L)
                .build();
    }

    public OfferResponse toOfferResponse(Offer o) {
        return OfferResponse.builder()
                .id(o.getId())
                .productId(o.getProduct().getId())
                .productName(o.getProduct().getName())
                .originalPrice(o.getOriginalPrice())
                .currentPrice(o.getCurrentPrice())
                .discountPercentage(o.getDiscountPercentage())
                .startDate(o.getStartDate())
                .endDate(o.getEndDate())
                .active(o.isActive())
                .title(o.getTitle())
                .description(o.getDescription())
                .build();
    }

    private List<String> parseFeatures(String json) {
        if (json == null || json.isBlank()) return List.of();
        try {
            return objectMapper.readValue(json, new TypeReference<>() {});
        } catch (Exception e) {
            return List.of();
        }
    }

    private String serializeFeatures(List<String> features) {
        if (features == null || features.isEmpty()) return "[]";
        try {
            return objectMapper.writeValueAsString(features);
        } catch (JsonProcessingException e) {
            return "[]";
        }
    }
}
