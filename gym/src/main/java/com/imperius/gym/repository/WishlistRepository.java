package com.imperius.gym.repository;

import com.imperius.gym.entity.WishlistItem;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface WishlistRepository extends JpaRepository<WishlistItem, Long> {
    List<WishlistItem> findByUserId(Long userId);
    List<WishlistItem> findByProductId(String productId);
    Optional<WishlistItem> findByUserIdAndProductId(Long userId, String productId);
    boolean existsByUserIdAndProductId(Long userId, String productId);
    void deleteByUserIdAndProductId(Long userId, String productId);
}
