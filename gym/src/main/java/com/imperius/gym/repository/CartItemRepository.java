package com.imperius.gym.repository;

import com.imperius.gym.entity.CartItem;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface CartItemRepository extends JpaRepository<CartItem, Long> {
    List<CartItem> findByUserId(Long userId);
    Optional<CartItem> findByUserIdAndProductId(Long userId, String productId);
    void deleteByUserId(Long userId);
    void deleteByUserIdAndProductId(Long userId, String productId);
}
