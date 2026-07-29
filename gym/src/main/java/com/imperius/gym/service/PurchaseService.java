package com.imperius.gym.service;

import com.imperius.gym.dto.request.PurchaseRequest;
import com.imperius.gym.dto.response.PurchaseResponse;
import com.imperius.gym.entity.*;
import com.imperius.gym.exception.ResourceNotFoundException;
import com.imperius.gym.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class PurchaseService {

    private final PurchaseRepository purchaseRepository;
    private final UserRepository userRepository;
    private final ProductRepository productRepository;
    private final OfferRepository offerRepository;
    private final CartItemRepository cartItemRepository;

    @Transactional(readOnly = true)
    public List<PurchaseResponse> getHistory(String email) {
        User user = getUser(email);
        return purchaseRepository.findByUserIdOrderByCreatedAtDesc(user.getId())
                .stream().map(this::toResponse).collect(Collectors.toList());
    }

    @Transactional
    public PurchaseResponse createPurchase(String email, PurchaseRequest req) {
        User user = getUser(email);

        List<PurchaseItem> purchaseItems = new ArrayList<>();
        BigDecimal total = BigDecimal.ZERO;

        for (PurchaseRequest.PurchaseItemRequest itemReq : req.getItems()) {
            Product product = productRepository.findById(itemReq.getProductId())
                    .orElseThrow(() -> new ResourceNotFoundException("Producto no encontrado: " + itemReq.getProductId()));

            BigDecimal originalPrice = product.getPrice();
            BigDecimal unitPrice = offerRepository.findByProductId(product.getId())
                    .filter(Offer::isActive)
                    .map(Offer::getCurrentPrice)
                    .orElse(originalPrice);

            BigDecimal subtotal = unitPrice.multiply(BigDecimal.valueOf(itemReq.getQuantity()));
            total = total.add(subtotal);

            purchaseItems.add(PurchaseItem.builder()
                    .productId(product.getId())
                    .productName(product.getName())
                    .quantity(itemReq.getQuantity())
                    .unitPrice(unitPrice)
                    .originalPrice(originalPrice)
                    .subtotal(subtotal)
                    .build());
        }

        Purchase purchase = Purchase.builder()
                .user(user)
                .total(total)
                .status(Purchase.Status.COMPLETED)
                .paymentMethod(req.getPaymentMethod())
                .items(purchaseItems)
                .build();

        // Link items to purchase
        purchaseItems.forEach(item -> item.setPurchase(purchase));

        Purchase saved = purchaseRepository.save(purchase);

        // Limpiar carrito después de comprar
        cartItemRepository.deleteByUserId(user.getId());

        return toResponse(saved);
    }

    /* ─── ADMIN: ALL PURCHASES ────────────────────────────── */
    @Transactional(readOnly = true)
    public List<PurchaseResponse> getAllPurchases() {
        return purchaseRepository.findAllByOrderByCreatedAtDesc()
                .stream().map(p -> {
                    PurchaseResponse res = toResponse(p);
                    res.setUserEmail(p.getUser().getEmail());
                    res.setUserName(p.getUser().getName() + " " + p.getUser().getLastName());
                    return res;
                }).collect(Collectors.toList());
    }

    /* ─── Helpers ─────────────────────────────────────────── */
    private PurchaseResponse toResponse(Purchase p) {
        List<PurchaseResponse.PurchaseItemResponse> items = p.getItems().stream()
                .map(i -> PurchaseResponse.PurchaseItemResponse.builder()
                        .productId(i.getProductId())
                        .productName(i.getProductName())
                        .quantity(i.getQuantity())
                        .unitPrice(i.getUnitPrice())
                        .originalPrice(i.getOriginalPrice())
                        .subtotal(i.getSubtotal())
                        .build())
                .collect(Collectors.toList());

        return PurchaseResponse.builder()
                .id(p.getId())
                .total(p.getTotal())
                .status(p.getStatus().name())
                .paymentMethod(p.getPaymentMethod())
                .createdAt(p.getCreatedAt())
                .items(items)
                .build();
    }

    private User getUser(String email) {
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("Usuario no encontrado"));
    }
}
