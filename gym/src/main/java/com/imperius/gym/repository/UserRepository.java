package com.imperius.gym.repository;

import com.imperius.gym.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

public interface UserRepository extends JpaRepository<User, Long> {
    Optional<User> findByEmail(String email);
    boolean existsByEmail(String email);
    boolean existsByDocumentNumber(String documentNumber);
    Optional<User> findByEmailAndSecurityAnswer(String email, String securityAnswer);
}
