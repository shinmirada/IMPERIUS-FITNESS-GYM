package com.imperius.gym.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.time.LocalDateTime;
import java.util.List;

@Data @Builder @NoArgsConstructor @AllArgsConstructor
public class ReviewResponse {
    private Long id;
    private String productId;
    private Long userId;
    private String userEmail;
    private String userName;
    private Integer rating;
    private String comment;
    private boolean edited;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
    private List<ReplyResponse> replies;

    @Data @Builder @NoArgsConstructor @AllArgsConstructor
    public static class ReplyResponse {
        private Long id;
        private Long userId;
        private String userEmail;
        private String userName;
        private String comment;
        private LocalDateTime createdAt;
    }
}
