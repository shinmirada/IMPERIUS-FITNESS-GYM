package com.imperius.gym.controller;

import org.springframework.http.ResponseEntity;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

@RestController
@RequestMapping("/api/public")
@RequiredArgsConstructor
@Slf4j
public class PingController {

    private final JdbcTemplate jdbcTemplate;

    // Endpoint para GitHub Actions (y health checks en general)
    @GetMapping("/health")
    public ResponseEntity<String> health() {
        return performPing();
    }

    // Endpoint para cron-job.org
    @GetMapping("/ping")
    public ResponseEntity<String> ping() {
        return performPing();
    }

    // Lógica compartida: mantiene despierto el Backend y la DB
    private ResponseEntity<String> performPing() {
        try {
            jdbcTemplate.execute("SELECT 1");
            log.info("Ping OK: Backend y DB activos.");
            return ResponseEntity.ok("ok");
        } catch (Exception e) {
            log.error("Ping DB error: {}", e.getMessage());
            return ResponseEntity.ok("up"); // Retorna 'up' si el backend vive pero la DB falla
        }
    }
}

