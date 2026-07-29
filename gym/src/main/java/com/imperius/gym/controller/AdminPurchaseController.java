package com.imperius.gym.controller;

import com.imperius.gym.dto.response.ApiResponse;
import com.imperius.gym.dto.response.PurchaseResponse;
import com.imperius.gym.service.PurchaseService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/admin/purchases")
@PreAuthorize("hasRole('ADMIN')")
@RequiredArgsConstructor
public class AdminPurchaseController {

    private final PurchaseService purchaseService;

    @GetMapping
    public ResponseEntity<ApiResponse<List<PurchaseResponse>>> getAll() {
        return ResponseEntity.ok(ApiResponse.ok(purchaseService.getAllPurchases()));
    }
}
