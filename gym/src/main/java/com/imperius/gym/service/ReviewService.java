package com.imperius.gym.service;

import com.imperius.gym.dto.request.ReviewRequest;
import com.imperius.gym.dto.request.ReplyRequest;
import com.imperius.gym.dto.response.ReviewResponse;
import com.imperius.gym.entity.Review;
import com.imperius.gym.entity.ReviewReply;
import com.imperius.gym.entity.User;
import com.imperius.gym.exception.DuplicateResourceException;
import com.imperius.gym.exception.ResourceNotFoundException;
import com.imperius.gym.repository.ProductRepository;
import com.imperius.gym.repository.ReviewRepository;
import com.imperius.gym.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class ReviewService {

    private final ReviewRepository reviewRepository;
    private final UserRepository userRepository;
    private final ProductRepository productRepository;

    @Transactional(readOnly = true)
    public List<ReviewResponse> getByProduct(String productId) {
        return reviewRepository.findByProductIdOrderByCreatedAtDesc(productId)
                .stream().map(this::toResponse).collect(Collectors.toList());
    }

    @Transactional
    public ReviewResponse createReview(String email, ReviewRequest req) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("Usuario no encontrado"));

        var product = productRepository.findById(req.getProductId())
                .orElseThrow(() -> new ResourceNotFoundException("Producto no encontrado"));

        if (reviewRepository.existsByProductIdAndUserId(req.getProductId(), user.getId())) {
            throw new DuplicateResourceException("Ya tienes una reseña para este producto");
        }

        Review review = Review.builder()
                .product(product)
                .user(user)
                .userEmail(user.getEmail())
                .userName(user.getName() + " " + user.getLastName())
                .rating(req.getRating())
                .comment(req.getComment())
                .edited(false)
                .build();

        return toResponse(reviewRepository.save(review));
    }

    @Transactional
    public ReviewResponse updateReview(String email, Long reviewId, ReviewRequest req) {
        Review review = reviewRepository.findById(reviewId)
                .orElseThrow(() -> new ResourceNotFoundException("Reseña no encontrada"));

        if (!review.getUserEmail().equals(email)) {
            throw new AccessDeniedException("No puedes editar esta reseña");
        }

        review.setRating(req.getRating());
        review.setComment(req.getComment());
        review.setEdited(true);
        return toResponse(reviewRepository.save(review));
    }

    @Transactional
    public void deleteReview(String email, Long reviewId, boolean isAdmin) {
        Review review = reviewRepository.findById(reviewId)
                .orElseThrow(() -> new ResourceNotFoundException("Reseña no encontrada"));

        if (!isAdmin && !review.getUserEmail().equals(email)) {
            throw new AccessDeniedException("No puedes eliminar esta reseña");
        }
        reviewRepository.delete(review);
    }

    @Transactional
    public ReviewResponse addReply(String email, Long reviewId, ReplyRequest req) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("Usuario no encontrado"));

        Review review = reviewRepository.findById(reviewId)
                .orElseThrow(() -> new ResourceNotFoundException("Reseña no encontrada"));

        ReviewReply reply = ReviewReply.builder()
                .review(review)
                .user(user)
                .userEmail(user.getEmail())
                .userName(user.getName() + " " + user.getLastName())
                .comment(req.getComment())
                .build();

        review.getReplies().add(reply);
        return toResponse(reviewRepository.save(review));
    }

    /* ─── Mapper ──────────────────────────────────────────── */
    private ReviewResponse toResponse(Review r) {
        List<ReviewResponse.ReplyResponse> replies = r.getReplies().stream()
                .map(rp -> ReviewResponse.ReplyResponse.builder()
                        .id(rp.getId())
                        .userId(rp.getUser().getId())
                        .userEmail(rp.getUserEmail())
                        .userName(rp.getUserName())
                        .comment(rp.getComment())
                        .createdAt(rp.getCreatedAt())
                        .build())
                .collect(Collectors.toList());

        return ReviewResponse.builder()
                .id(r.getId())
                .productId(r.getProduct().getId())
                .userId(r.getUser().getId())
                .userEmail(r.getUserEmail())
                .userName(r.getUserName())
                .rating(r.getRating())
                .comment(r.getComment())
                .edited(r.isEdited())
                .createdAt(r.getCreatedAt())
                .updatedAt(r.getUpdatedAt())
                .replies(replies)
                .build();
    }
}
