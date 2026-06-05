package com.imperius.gym.service;

import com.imperius.gym.dto.request.OfferRequest;
import com.imperius.gym.dto.response.OfferResponse;
import com.imperius.gym.entity.Notification;
import com.imperius.gym.entity.Offer;
import com.imperius.gym.entity.Product;
import com.imperius.gym.entity.User;
import com.imperius.gym.entity.WishlistItem;
import com.imperius.gym.exception.ResourceNotFoundException;
import com.imperius.gym.repository.NotificationRepository;
import com.imperius.gym.repository.OfferRepository;
import com.imperius.gym.repository.ProductRepository;
import com.imperius.gym.repository.WishlistRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
public class OfferService {

    private final OfferRepository offerRepository;
    private final ProductRepository productRepository;
    private final WishlistRepository wishlistRepository;
    private final NotificationRepository notificationRepository;
    private final ProductService productService;

    @Transactional(readOnly = true)
    public List<OfferResponse> getAllOffers() {
        return offerRepository.findAll().stream()
                .map(productService::toOfferResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<OfferResponse> getActiveOffers() {
        return offerRepository.findActiveOffers(LocalDateTime.now()).stream()
                .map(productService::toOfferResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public OfferResponse getById(Long id) {
        Offer offer = offerRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Oferta no encontrada: " + id));
        return productService.toOfferResponse(offer);
    }

    @Transactional
    public OfferResponse createOffer(OfferRequest req) {
        if (req.getEndDate().isBefore(req.getStartDate())) {
            throw new IllegalArgumentException("La fecha de fin debe ser posterior a la de inicio");
        }

        Product product = productRepository.findById(req.getProductId())
                .orElseThrow(() -> new ResourceNotFoundException("Producto no encontrado: " + req.getProductId()));

        // Si ya tiene oferta, reemplazar
        offerRepository.findByProductId(req.getProductId())
                .ifPresent(offerRepository::delete);

        Offer offer = Offer.builder()
                .product(product)
                .originalPrice(product.getPrice())
                .currentPrice(req.getCurrentPrice())
                .discountPercentage(req.getDiscountPercentage())
                .startDate(req.getStartDate())
                .endDate(req.getEndDate())
                .title(req.getTitle())
                .description(req.getDescription())
                .build();

        offer = offerRepository.save(offer);

        // Notificar a usuarios que tienen el producto en wishlist
        if (offer.isActive()) {
            notifyWishlistUsers(offer, product);
        }

        return productService.toOfferResponse(offer);
    }

    @Transactional
    public void deleteOffer(Long offerId) {
        Offer offer = offerRepository.findById(offerId)
                .orElseThrow(() -> new ResourceNotFoundException("Oferta no encontrada: " + offerId));
        offerRepository.delete(offer);
    }

    /* ─── Notificaciones ──────────────────────────────────── */
    private void notifyWishlistUsers(Offer offer, Product product) {
        // Consulta directa a BD — sin cargar toda la tabla en memoria
        List<WishlistItem> items = wishlistRepository.findByProductId(product.getId());

        for (WishlistItem item : items) {
            User user = item.getUser();
            Notification notif = Notification.builder()
                    .user(user)
                    .type("OFFER")
                    .title(offer.getTitle() != null ? offer.getTitle() : "🎉 ¡Nuevo descuento disponible!")
                    .message(offer.getDescription() != null ? offer.getDescription()
                            : "Un producto de tu lista de deseos tiene " + offer.getDiscountPercentage() + "% de descuento")
                    .productId(product.getId())
                    .read(false)
                    .build();
            notificationRepository.save(notif);
        }
    }
}
