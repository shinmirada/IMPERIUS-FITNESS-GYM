package com.imperius.gym.controller;

import com.imperius.gym.dto.response.ApiResponse;
import com.imperius.gym.dto.response.WishlistItemResponse;
import com.imperius.gym.service.WishlistService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/wishlist")
@RequiredArgsConstructor
public class WishlistController {

    private final WishlistService wishlistService;

    @GetMapping
    public ResponseEntity<ApiResponse<List<WishlistItemResponse>>> getWishlist(
            @AuthenticationPrincipal UserDetails principal) {
        return ResponseEntity.ok(ApiResponse.ok(wishlistService.getWishlist(principal.getUsername())));
    }

    @PostMapping("/{productId}")
    public ResponseEntity<ApiResponse<WishlistItemResponse>> add(
            @AuthenticationPrincipal UserDetails principal,
            @PathVariable String productId) {
        WishlistItemResponse response = wishlistService.addToWishlist(principal.getUsername(), productId);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.ok("Producto agregado a lista de deseos", response));
    }

    @DeleteMapping("/{productId}")
    public ResponseEntity<ApiResponse<Void>> remove(
            @AuthenticationPrincipal UserDetails principal,
            @PathVariable String productId) {
        wishlistService.removeFromWishlist(principal.getUsername(), productId);
        return ResponseEntity.ok(ApiResponse.ok("Producto eliminado de lista de deseos", null));
    }
}
