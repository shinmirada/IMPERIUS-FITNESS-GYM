package com.imperius.gym.controller;

import com.imperius.gym.dto.request.OfferRequest;
import com.imperius.gym.dto.response.ApiResponse;
import com.imperius.gym.dto.response.OfferResponse;
import com.imperius.gym.service.OfferService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/offers")
@RequiredArgsConstructor
public class OfferController {

    private final OfferService offerService;

    @GetMapping
    public ResponseEntity<ApiResponse<List<OfferResponse>>> getAll() {
        return ResponseEntity.ok(ApiResponse.ok(offerService.getAllOffers()));
    }

    @GetMapping("/active")
    public ResponseEntity<ApiResponse<List<OfferResponse>>> getActive() {
        return ResponseEntity.ok(ApiResponse.ok(offerService.getActiveOffers()));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<OfferResponse>> getById(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.ok(offerService.getById(id)));
    }

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<OfferResponse>> create(@Valid @RequestBody OfferRequest req) {
        OfferResponse response = offerService.createOffer(req);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.ok("Oferta creada exitosamente", response));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<Void>> delete(@PathVariable Long id) {
        offerService.deleteOffer(id);
        return ResponseEntity.ok(ApiResponse.ok("Oferta eliminada", null));
    }
}
