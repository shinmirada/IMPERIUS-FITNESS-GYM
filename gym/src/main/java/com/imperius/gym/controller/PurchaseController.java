package com.imperius.gym.controller;

import com.imperius.gym.dto.request.PurchaseRequest;
import com.imperius.gym.dto.response.ApiResponse;
import com.imperius.gym.dto.response.PurchaseResponse;
import com.imperius.gym.service.PurchaseService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/purchases")
@RequiredArgsConstructor
public class PurchaseController {

    private final PurchaseService purchaseService;

    @GetMapping
    public ResponseEntity<ApiResponse<List<PurchaseResponse>>> getHistory(
            @AuthenticationPrincipal UserDetails principal) {
        return ResponseEntity.ok(ApiResponse.ok(purchaseService.getHistory(principal.getUsername())));
    }

    @PostMapping
    public ResponseEntity<ApiResponse<PurchaseResponse>> create(
            @AuthenticationPrincipal UserDetails principal,
            @Valid @RequestBody PurchaseRequest req) {
        PurchaseResponse response = purchaseService.createPurchase(principal.getUsername(), req);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.ok("Compra realizada exitosamente", response));
    }
}
