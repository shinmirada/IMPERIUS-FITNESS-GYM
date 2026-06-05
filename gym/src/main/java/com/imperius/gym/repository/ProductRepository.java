package com.imperius.gym.repository;

import com.imperius.gym.entity.Product;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface ProductRepository extends JpaRepository<Product, String> {
    List<Product> findByActiveTrue();
    List<Product> findByCategoryAndActiveTrue(String category);
    List<Product> findByCategoryAndSubcategoryAndActiveTrue(String category, String subcategory);
    List<Product> findByBestsellerTrueAndActiveTrue();
}
