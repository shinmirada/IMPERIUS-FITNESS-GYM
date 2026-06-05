# Tareas — Fase de Estabilización y Bugs (Post-T11)

Esta lista aborda los bugs críticos (endpoints PHP remanentes) y funcionalidades faltantes detectadas en la auditoría final.

## 🔴 Crítico (Bloquea el funcionamiento correcto)

- [x] **T1** Migrar `dialogo-pago.tsx` para usar `purchasesApi.create()` de Spring Boot (eliminar `send-order.php`).
- [x] **T2** Crear endpoints de Recuperación de Contraseña en el backend Spring Boot (`/api/auth/forgot-password`, `/api/auth/reset-password`).
- [x] **T3** Migrar `dialogo-recuperacion-contrasena.tsx` para usar los nuevos endpoints de Spring Boot (eliminar PHP).
- [x] **T8** Configurar envío real de correos (SMTP) para la recuperación de contraseñas de la manera más óptima y gratuita para el cliente (vía Gmail SMTP).

## 🟡 Funcionalidades Incompletas

- [x] **T4** Panel Admin: Añadir modales de "Crear" y "Editar" producto en `app/admin/productos/page.tsx`.
- [x] **T5** Panel Admin: Crear endpoint backend `GET /api/admin/purchases` para consultar todas las ventas.
- [x] **T6** Panel Admin: Conectar Dashboard y nueva página de Ventas al endpoint `GET /api/admin/purchases`.
- [x] **T7** Autenticación: Añadir validación real del token al cargar la app usando `/api/users/me` en lugar de confiar ciegamente en `localStorage`.
