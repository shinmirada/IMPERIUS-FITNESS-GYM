package com.imperius.gym.controller;

import com.imperius.gym.dto.request.ReplyRequest;
import com.imperius.gym.dto.request.ReviewRequest;
import com.imperius.gym.dto.response.ApiResponse;
import com.imperius.gym.dto.response.ReviewResponse;
import com.imperius.gym.service.ReviewService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/reviews")
@RequiredArgsConstructor
public class ReviewController {

    private final ReviewService reviewService;

    @GetMapping("/product/{productId}")
    public ResponseEntity<ApiResponse<List<ReviewResponse>>> getByProduct(@PathVariable String productId) {
        return ResponseEntity.ok(ApiResponse.ok(reviewService.getByProduct(productId)));
    }

    @PostMapping
    public ResponseEntity<ApiResponse<ReviewResponse>> create(
            @AuthenticationPrincipal UserDetails principal,
            @Valid @RequestBody ReviewRequest req) {
        ReviewResponse response = reviewService.createReview(principal.getUsername(), req);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.ok("Reseña creada", response));
    }

    @PutMapping("/{id}")
    public ResponseEntity<ApiResponse<ReviewResponse>> update(
            @AuthenticationPrincipal UserDetails principal,
            @PathVariable Long id,
            @Valid @RequestBody ReviewRequest req) {
        ReviewResponse response = reviewService.updateReview(principal.getUsername(), id, req);
        return ResponseEntity.ok(ApiResponse.ok("Reseña actualizada", response));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<Void>> delete(
            @AuthenticationPrincipal UserDetails principal,
            @PathVariable Long id) {
        boolean isAdmin = principal.getAuthorities().stream()
                .anyMatch(a -> a.getAuthority().equals("ROLE_ADMIN"));
        reviewService.deleteReview(principal.getUsername(), id, isAdmin);
        return ResponseEntity.ok(ApiResponse.ok("Reseña eliminada", null));
    }

    @PostMapping("/{id}/reply")
    public ResponseEntity<ApiResponse<ReviewResponse>> addReply(
            @AuthenticationPrincipal UserDetails principal,
            @PathVariable Long id,
            @Valid @RequestBody ReplyRequest req) {
        ReviewResponse response = reviewService.addReply(principal.getUsername(), id, req);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.ok("Respuesta agregada", response));
    }
}
