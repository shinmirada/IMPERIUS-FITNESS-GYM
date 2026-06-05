package com.imperius.gym.service;

import com.imperius.gym.dto.response.OfferResponse;
import com.imperius.gym.dto.response.WishlistItemResponse;
import com.imperius.gym.entity.Offer;
import com.imperius.gym.entity.Product;
import com.imperius.gym.entity.User;
import com.imperius.gym.entity.WishlistItem;
import com.imperius.gym.exception.DuplicateResourceException;
import com.imperius.gym.exception.ResourceNotFoundException;
import com.imperius.gym.repository.OfferRepository;
import com.imperius.gym.repository.ProductRepository;
import com.imperius.gym.repository.UserRepository;
import com.imperius.gym.repository.WishlistRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class WishlistService {

    private final WishlistRepository wishlistRepository;
    private final UserRepository userRepository;
    private final ProductRepository productRepository;
    private final OfferRepository offerRepository;
    private final ProductService productService;

    @Transactional(readOnly = true)
    public List<WishlistItemResponse> getWishlist(String email) {
        User user = getUser(email);
        return wishlistRepository.findByUserId(user.getId())
                .stream().map(this::toResponse).collect(Collectors.toList());
    }

    @Transactional
    public WishlistItemResponse addToWishlist(String email, String productId) {
        User user = getUser(email);
        Product product = productRepository.findById(productId)
                .orElseThrow(() -> new ResourceNotFoundException("Producto no encontrado: " + productId));

        if (wishlistRepository.existsByUserIdAndProductId(user.getId(), productId)) {
            throw new DuplicateResourceException("El producto ya está en tu lista de deseos");
        }

        WishlistItem item = WishlistItem.builder()
                .user(user)
                .product(product)
                .build();

        return toResponse(wishlistRepository.save(item));
    }

    @Transactional
    public void removeFromWishlist(String email, String productId) {
        User user = getUser(email);
        if (!wishlistRepository.existsByUserIdAndProductId(user.getId(), productId)) {
            throw new ResourceNotFoundException("Producto no encontrado en lista de deseos");
        }
        wishlistRepository.deleteByUserIdAndProductId(user.getId(), productId);
    }

    /* ─── Helpers ─────────────────────────────────────────── */
    private WishlistItemResponse toResponse(WishlistItem item) {
        Product p = item.getProduct();
        OfferResponse offerResp = offerRepository.findByProductId(p.getId())
                .filter(Offer::isActive)
                .map(productService::toOfferResponse)
                .orElse(null);

        return WishlistItemResponse.builder()
                .id(item.getId())
                .productId(p.getId())
                .productName(p.getName())
                .productImage(p.getImage())
                .productCategory(p.getCategory())
                .productPrice(p.getPrice())
                .activeOffer(offerResp)
                .addedAt(item.getAddedAt())
                .build();
    }

    private User getUser(String email) {
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("Usuario no encontrado"));
    }
}
