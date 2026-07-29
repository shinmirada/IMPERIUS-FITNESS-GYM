package com.imperius.gym.controller;

import com.imperius.gym.dto.response.ApiResponse;
import com.imperius.gym.dto.response.ProductResponse;
import com.imperius.gym.service.ProductService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/admin/products")
@RequiredArgsConstructor
public class AdminProductController {

    private final ProductService productService;

    @GetMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<List<ProductResponse>>> getAllAdmin() {
        return ResponseEntity.ok(ApiResponse.ok(productService.getAllAdminProducts()));
    }
}
