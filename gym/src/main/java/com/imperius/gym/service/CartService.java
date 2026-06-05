package com.imperius.gym.service;

import com.imperius.gym.dto.request.CartItemRequest;
import com.imperius.gym.dto.response.CartResponse;
import com.imperius.gym.entity.CartItem;
import com.imperius.gym.entity.Offer;
import com.imperius.gym.entity.Product;
import com.imperius.gym.entity.User;
import com.imperius.gym.exception.ResourceNotFoundException;
import com.imperius.gym.repository.CartItemRepository;
import com.imperius.gym.repository.OfferRepository;
import com.imperius.gym.repository.ProductRepository;
import com.imperius.gym.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class CartService {

    private final CartItemRepository cartItemRepository;
    private final UserRepository userRepository;
    private final ProductRepository productRepository;
    private final OfferRepository offerRepository;

    @Transactional(readOnly = true)
    public CartResponse getCart(String email) {
        User user = getUser(email);
        List<CartItem> items = cartItemRepository.findByUserId(user.getId());
        return toCartResponse(items);
    }

    @Transactional
    public CartResponse addItem(String email, CartItemRequest req) {
        User user = getUser(email);
        Product product = productRepository.findById(req.getProductId())
                .orElseThrow(() -> new ResourceNotFoundException("Producto no encontrado: " + req.getProductId()));

        Optional<CartItem> existing = cartItemRepository.findByUserIdAndProductId(user.getId(), req.getProductId());

        if (existing.isPresent()) {
            CartItem item = existing.get();
            item.setQuantity(item.getQuantity() + req.getQuantity());
            cartItemRepository.save(item);
        } else {
            BigDecimal finalPrice = getEffectivePrice(product);
            BigDecimal originalPrice = product.getPrice();

            CartItem item = CartItem.builder()
                    .user(user)
                    .product(product)
                    .quantity(req.getQuantity())
                    .priceAtTime(finalPrice)
                    .originalPriceAtTime(originalPrice)
                    .build();
            cartItemRepository.save(item);
        }

        return getCart(email);
    }

    @Transactional
    public CartResponse updateQuantity(String email, Long itemId, int quantity) {
        User user = getUser(email);
        CartItem item = cartItemRepository.findById(itemId)
                .orElseThrow(() -> new ResourceNotFoundException("Ítem no encontrado"));

        if (!item.getUser().getId().equals(user.getId())) {
            throw new ResourceNotFoundException("Ítem no encontrado");
        }

        if (quantity <= 0) {
            cartItemRepository.delete(item);
        } else {
            item.setQuantity(quantity);
            cartItemRepository.save(item);
        }
        return getCart(email);
    }

    @Transactional
    public CartResponse removeItem(String email, Long itemId) {
        User user = getUser(email);
        CartItem item = cartItemRepository.findById(itemId)
                .orElseThrow(() -> new ResourceNotFoundException("Ítem no encontrado"));

        if (!item.getUser().getId().equals(user.getId())) {
            throw new ResourceNotFoundException("Ítem no encontrado");
        }
        cartItemRepository.delete(item);
        return getCart(email);
    }

    @Transactional
    public void clearCart(String email) {
        User user = getUser(email);
        cartItemRepository.deleteByUserId(user.getId());
    }

    /* ─── Helpers ─────────────────────────────────────────── */
    private BigDecimal getEffectivePrice(Product product) {
        return offerRepository.findByProductId(product.getId())
                .filter(Offer::isActive)
                .map(Offer::getCurrentPrice)
                .orElse(product.getPrice());
    }

    private CartResponse toCartResponse(List<CartItem> items) {
        List<CartResponse.CartItemResponse> itemResponses = items.stream()
                .map(i -> CartResponse.CartItemResponse.builder()
                        .id(i.getId())
                        .productId(i.getProduct().getId())
                        .productName(i.getProduct().getName())
                        .productImage(i.getProduct().getImage())
                        .productCategory(i.getProduct().getCategory())
                        .quantity(i.getQuantity())
                        .priceAtTime(i.getPriceAtTime())
                        .originalPriceAtTime(i.getOriginalPriceAtTime())
                        .subtotal(i.getPriceAtTime().multiply(BigDecimal.valueOf(i.getQuantity())))
                        .addedAt(i.getAddedAt())
                        .build())
                .collect(Collectors.toList());

        BigDecimal total = itemResponses.stream()
                .map(CartResponse.CartItemResponse::getSubtotal)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        int count = items.stream().mapToInt(CartItem::getQuantity).sum();

        return CartResponse.builder()
                .items(itemResponses)
                .total(total)
                .itemCount(count)
                .build();
    }

    private User getUser(String email) {
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("Usuario no encontrado"));
    }
}
