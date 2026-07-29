-- V4__add_reset_password_columns.sql
-- Agregar columnas para recuperación de contraseña en la tabla de usuarios

ALTER TABLE users 
ADD COLUMN reset_password_code VARCHAR(6),
ADD COLUMN reset_password_expires_at TIMESTAMP;
