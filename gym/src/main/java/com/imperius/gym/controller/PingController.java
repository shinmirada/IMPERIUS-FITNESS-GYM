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

    // Endpoint ultra ligero: solo confirma que el servidor está vivo (NO toca la DB)
    @GetMapping("/health")
    public ResponseEntity<String> health() {
        return ResponseEntity.ok("ok");
    }

    // Ping completo: verifica servidor + base de datos
    @GetMapping("/ping")
    public ResponseEntity<String> ping() {
        try {
            jdbcTemplate.execute("SELECT 1");
            log.info("Ping OK: Backend y DB activos.");
            return ResponseEntity.ok("ok");
        } catch (Exception e) {
            log.error("Ping DB error: {}", e.getMessage());
            return ResponseEntity.ok("up");
        }
    }
}

