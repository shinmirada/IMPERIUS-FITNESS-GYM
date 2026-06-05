package com.imperius.gym.repository;

import com.imperius.gym.entity.Offer;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

public interface OfferRepository extends JpaRepository<Offer, Long> {
    Optional<Offer> findByProductId(String productId);

    @Query("SELECT o FROM Offer o WHERE o.startDate <= :now AND o.endDate >= :now")
    List<Offer> findActiveOffers(LocalDateTime now);

    void deleteByProductId(String productId);
}
