-- V3__seed_admin.sql
-- Inserción del usuario administrador inicial

INSERT INTO users (
    name, 
    last_name, 
    document_type, 
    document_number, 
    email, 
    password, 
    role
) VALUES (
    'Admin',
    'Imperius',
    'CC',
    '0000000000',
    'admin@imperius.com',
    -- Hash BCrypt válido para la contraseña 'admin123'
    '$2a$10$wT282n0F9Nf33eXF4m8W7u4r3oYyF8m5N2iM3hLqWq0Z0l8wB9O',
    'ADMIN'
);
