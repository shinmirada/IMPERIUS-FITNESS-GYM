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

    @GetMapping("/ping")
    public ResponseEntity<String> ping() {
        try {
            // Hacemos una consulta super ligera a la base de datos para mantenerla despierta
            jdbcTemplate.execute("SELECT 1");
            log.info("Ping recibido: Backend y Base de Datos están activos.");
            return ResponseEntity.ok("pong");
        } catch (Exception e) {
            log.error("Error al hacer ping a la base de datos", e);
            return ResponseEntity.status(500).body("Error de base de datos");
        }
    }
}
