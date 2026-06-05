# 🏋️ Imperius Fitness Gym — Auditoría del Backend (Spring Boot)

> Revisión completa del estado actual del API REST. Puerto: `8080`. Stack: Spring Boot 3.2.3 + MySQL + Flyway + JWT.

---

## ✅ Lo que YA está implementado y correcto

### Estructura general
| Capa | Estado |
|------|--------|
| Entities (JPA) | ✅ Completas |
| Repositories | ✅ Completos |
| Services | ✅ Completos |
| Controllers | ✅ Completos |
| DTOs Request/Response | ✅ Completos |
| Migrations SQL (Flyway) | ✅ V1 + V2 |
| Seguridad JWT (JJWT 0.12.5) | ✅ Implementada |
| CORS Config | ✅ Configurado |
| GlobalExceptionHandler | ✅ Cubre todos los casos |

### Módulos implementados

| Módulo | Endpoints | Notas |
|--------|-----------|-------|
| **Auth** | `POST /api/auth/register`, `/login`, `/refresh`, `/logout`, `/recover-password`, `PUT /change-password` | ✅ Refresh token rotativo |
| **Products** | `GET /api/products`, `/featured`, `/{id}`, `POST`, `PUT`, `DELETE` | ✅ Solo ADMIN para escritura |
| **Offers** | `GET /api/offers`, `/active`, `POST`, `DELETE /{id}` | ✅ Notifica wishlist al crear oferta |
| **Cart** | `GET /api/cart`, `POST /add`, `PUT /{id}`, `DELETE /{id}`, `DELETE /clear` | ✅ Precio congelado al agregar |
| **Wishlist** | `GET /api/wishlist`, `POST /{productId}`, `DELETE /{productId}` | ✅ Incluye oferta activa |
| **Purchases** | `GET /api/purchases`, `POST` | ✅ Limpia carrito post-compra |
| **Reviews** | `GET /product/{productId}`, `POST`, `PUT /{id}`, `DELETE /{id}`, `POST /{id}/reply` | ✅ 1 reseña por usuario/producto |
| **Notifications** | `GET /api/notifications`, `PUT /{id}/read`, `PUT /read-all` | ✅ Auto-generadas al crear oferta |

---

## ⚠️ Bugs y problemas detectados

### 🔴 CRÍTICO — `JwtTokenProvider.getSigningKey()` doble encoding
```java
// ACTUAL (incorrecto):
byte[] keyBytes = Decoders.BASE64.decode(
    java.util.Base64.getEncoder().encodeToString(jwtSecret.getBytes())
);
```
El secreto se convierte a Base64 **y luego** se intenta decodificar como Base64. Si el secreto no es Base64-válido esto puede generar claves débiles o errores silenciosos.

**Fix:**
```java
// CORRECTO — usar directamente los bytes del secreto:
SecretKey getSigningKey() {
    return Keys.hmacShaKeyFor(jwtSecret.getBytes(StandardCharsets.UTF_8));
}
```

---

### 🟡 MODERADO — `OfferService.notifyWishlistUsers()` carga TODOS los wishlist items
```java
List<WishlistItem> items = wishlistRepository.findAll().stream()  // ← PROBLEMA
        .filter(w -> w.getProduct().getId().equals(product.getId()))
        ...
```
Carga toda la tabla en memoria y filtra en Java. Con muchos usuarios esto se vuelve un problema de performance.

**Fix sugerido:** Agregar método al repositorio:
```java
List<WishlistItem> findByProductId(String productId);
```

---

### 🟡 MODERADO — `Offer.isActive()` sin columna DB: no es queryable por SQL
El método `isActive()` se calcula en Java comparando fechas. Esto significa que:
- No se puede filtrar activas directamente en SQL de forma nativa desde JPA
- `OfferRepository.findActiveOffers()` necesita una query JPQL que funcione con fechas

Verificar que el repository tenga el método correctamente definido:
```java
@Query("SELECT o FROM Offer o WHERE o.startDate <= :now AND o.endDate >= :now")
List<Offer> findActiveOffers(@Param("now") LocalDateTime now);
```

---

### 🟡 MODERADO — `User.java` sin `@PreUpdate` para `updatedAt`
La entidad `User` tiene `@PrePersist` pero **no tiene campo `updatedAt`**. Si el frontend necesita saber cuándo fue la última modificación (contraseña, etc.), esto falta.

---

### 🟡 MODERADO — `ReviewController.deleteReview` — doble verificación de rol manual
```java
boolean isAdmin = principal.getAuthorities().stream()
        .anyMatch(a -> a.getAuthority().equals("ROLE_ADMIN"));
```
Esto es frágil. Debería usar `@PreAuthorize` o pasar el objeto completo de autenticación.

---

### 🟢 MENOR — `SecurityConfig` no registra `corsConfigurationSource` explícitamente en la cadena
Tienes tanto `CorsFilter` bean como `corsConfigurationSource` bean en `CorsConfig.java`. Spring puede aplicar CORS dos veces o en orden incorrecto. Lo correcto es usar **uno solo**:
```java
// En SecurityConfig.filterChain:
.cors(cors -> cors.configurationSource(corsConfigurationSource()))
```

---

### 🟢 MENOR — `ProductRequest` sin validación del campo `id`
Si `id` llega vacío/null en el POST de creación, el error será un constraint de DB, no una validación limpia de `@NotBlank`.

---

## ❌ Lo que FALTA implementar

### 1. **Endpoint de perfil de usuario** — `GET/PUT /api/users/me`
No existe ningún endpoint para que el usuario vea o edite sus datos (nombre, apellido, documento, etc.). El frontend seguramente lo necesita.

**Mínimo necesario:**
```
GET  /api/users/me          → retorna UserResponse del usuario autenticado
PUT  /api/users/me          → actualiza nombre, apellido, etc.
```

### 2. **`OfferController` — falta endpoint `/api/offers/{id}` (GET by ID)**
Existe `GET /api/offers` y `GET /api/offers/active`, pero **no hay `GET /api/offers/{id}`**. Si el frontend necesita ver el detalle de una oferta específica, falta.

### 3. **`CartController` — falta mapeo explícito de `PUT` y `DELETE` rutas**
Según el controller actual, revisar que las rutas `PUT /api/cart/{itemId}` y `DELETE /api/cart/{itemId}` estén correctamente mapeadas (necesito ver el `CartController` completo para confirmar).

### 4. **Admin endpoint para gestión de usuarios**
No hay endpoints de administración para:
- `GET /api/admin/users` — listar usuarios
- `GET /api/admin/users/{id}` — ver usuario específico
- `DELETE /api/admin/users/{id}` — eliminar usuario

### 5. **Seed de usuario ADMIN**
La migración `V2__seed_products.sql` puebla productos pero **no crea ningún usuario ADMIN**. Sin un admin inicial, no se pueden crear/editar productos ni ofertas.

**Falta una migración `V3__seed_admin.sql`:**
```sql
INSERT INTO users (name, last_name, document_type, document_number, email, password, role, created_at)
VALUES ('Admin', 'Imperius', 'DNI', '00000000', 'admin@imperius.com',
        '$2a$10$...bcrypt_hash...', 'ADMIN', NOW());
```

### 6. **`docker-compose.yml` — verificar variables de entorno con `.env`**
El `.env` en la raíz debe tener `DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER`, `DB_PASSWORD`, `JWT_SECRET`. Necesita verificación.

---

## 📋 Resumen priorizado

| Prioridad | Problema | Impacto |
|-----------|----------|---------|
| 🔴 P1 | Fix `JwtTokenProvider.getSigningKey()` | Seguridad JWT rota |
| 🔴 P1 | Crear usuario ADMIN inicial (V3 migration) | Sin esto no se pueden usar endpoints ADMIN |
| 🟡 P2 | Crear `GET/PUT /api/users/me` | Frontend sin perfil de usuario |
| 🟡 P2 | Fix `OfferService.notifyWishlistUsers()` | Performance con escala |
| 🟡 P2 | `GET /api/offers/{id}` faltante | API incompleta |
| 🟢 P3 | Fix CORS config duplicada | Posibles errores preflight |
| 🟢 P3 | Endpoints admin usuarios | Administración completa |

---

## 🚀 Estado general

El backend está **~85% completo**. La arquitectura es sólida y bien diseñada. Los problemas principales son:
1. Un bug crítico en JWT que debe corregirse antes de producción
2. Falta el endpoint de perfil de usuario
3. Falta el usuario ADMIN inicial para poder operar
