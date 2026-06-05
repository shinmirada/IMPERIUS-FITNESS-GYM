package com.imperius.gym.controller;

import com.imperius.gym.dto.request.CartItemRequest;
import com.imperius.gym.dto.response.ApiResponse;
import com.imperius.gym.dto.response.CartResponse;
import com.imperius.gym.service.CartService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/cart")
@RequiredArgsConstructor
public class CartController {

    private final CartService cartService;

    @GetMapping
    public ResponseEntity<ApiResponse<CartResponse>> getCart(@AuthenticationPrincipal UserDetails principal) {
        return ResponseEntity.ok(ApiResponse.ok(cartService.getCart(principal.getUsername())));
    }

    @PostMapping
    public ResponseEntity<ApiResponse<CartResponse>> addItem(
            @AuthenticationPrincipal UserDetails principal,
            @Valid @RequestBody CartItemRequest req) {
        return ResponseEntity.ok(ApiResponse.ok("Producto agregado al carrito",
                cartService.addItem(principal.getUsername(), req)));
    }

    @PutMapping("/{itemId}")
    public ResponseEntity<ApiResponse<CartResponse>> updateQuantity(
            @AuthenticationPrincipal UserDetails principal,
            @PathVariable Long itemId,
            @RequestParam int quantity) {
        return ResponseEntity.ok(ApiResponse.ok(
                cartService.updateQuantity(principal.getUsername(), itemId, quantity)));
    }

    @DeleteMapping("/{itemId}")
    public ResponseEntity<ApiResponse<CartResponse>> removeItem(
            @AuthenticationPrincipal UserDetails principal,
            @PathVariable Long itemId) {
        return ResponseEntity.ok(ApiResponse.ok(
                cartService.removeItem(principal.getUsername(), itemId)));
    }

    @DeleteMapping
    public ResponseEntity<ApiResponse<Void>> clearCart(@AuthenticationPrincipal UserDetails principal) {
        cartService.clearCart(principal.getUsername());
        return ResponseEntity.ok(ApiResponse.ok("Carrito vaciado", null));
    }
}
