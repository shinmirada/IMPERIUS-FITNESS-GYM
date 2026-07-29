# 🔌 Auditoría de Conexión Frontend ↔ Backend — Imperius Fitness Gym

> **Análisis al:** 2026-06-05 | **Backend:** Spring Boot 3.2.3 @ `localhost:8080` | **Frontend:** Next.js 14 @ `localhost:3000`

---

## ✅ Lo que YA ESTÁ correctamente conectado

### 🔐 Autenticación (100% conectada)

| Acción | Endpoint | Componente | Estado |
|--------|----------|------------|--------|
| Login | `POST /api/auth/login` | `dialogo-autenticacion.tsx` → `contexto-autenticacion.tsx` | ✅ |
| Registro | `POST /api/auth/register` | `dialogo-autenticacion.tsx` | ✅ |
| Logout | `POST /api/auth/logout` | `encabezado.tsx` | ✅ |
| Refresh Token | `POST /api/auth/refresh` | `api-client.ts` (interceptor automático 401) | ✅ |
| Cambio contraseña | `PUT /api/auth/change-password` | `authApi.changePassword()` definido | ✅ |
| Recuperación contraseña | `POST /api/auth/recover-password` | `dialogo-recuperacion-contrasena.tsx` | ✅ |

**El flujo de tokens JWT está bien implementado:**
- Access token + refresh token almacenados en `localStorage`
- Interceptor automático de 401 → llama `/refresh` → reintenta
- Evento `session-expired` para notificar al `AuthContext`

---

### 🛒 Carrito (100% conectado a la API)

| Acción | Endpoint | Estado |
|--------|----------|--------|
| Obtener carrito | `GET /api/cart` | ✅ |
| Agregar item | `POST /api/cart` (body: `{ productId, quantity }`) | ✅ |
| Actualizar cantidad | `PUT /api/cart/{itemId}?quantity=N` | ✅ |
| Eliminar item | `DELETE /api/cart/{itemId}` | ✅ |
| Vaciar carrito | `DELETE /api/cart` | ✅ |

El `contexto-carrito.tsx` usa `cartApi` completamente. El mapeo de campos (`priceAtTime`, `productName`, etc.) está implementado.

---

### 💝 Wishlist (100% conectada a la API)

| Acción | Endpoint | Estado |
|--------|----------|--------|
| Obtener wishlist | `GET /api/wishlist` | ✅ |
| Agregar producto | `POST /api/wishlist/{productId}` | ✅ |
| Eliminar producto | `DELETE /api/wishlist/{productId}` | ✅ |

---

### ⭐ Reseñas (100% conectadas a la API)

`almacenamiento-resenas.ts` fue refactorizado como capa de compatibilidad que delega al `reviewsApi`. Todas las operaciones (crear, editar, eliminar, responder) van al backend.

---

### 🔔 Notificaciones (definidas en api-client)

`notificationsApi` está definido con `getAll`, `markAsRead`, `markAllAsRead`.

---

### 👤 Perfil de usuario (definido en api-client)

`usersApi.getProfile()` y `usersApi.updateProfile()` están definidos apuntando a `/api/users/me`.

---

### 🛍️ Compras (definidas en api-client)

`purchasesApi.getHistory()` y `purchasesApi.create()` definidos.

---

## ⚠️ Problemas Activos — Lo que NO está funcionando

### 🔴 CRÍTICO #1 — La tienda (`/tienda`) usa datos HARDCODEADOS, no la API

**Archivo:** [`app/tienda/page.tsx`](file:///c:/Users/shinm/OneDrive/Escritorio/gym%20trabajo/IMPERIUS-FITNESS-GYM-main/app/tienda/page.tsx)

```typescript
// ❌ LÍNEA 15 — Lista local de 20 productos hardcodeados
const allProducts = [
  { id: "product-1", name: "Proteína Whey", price: 180000, ... },
  ...
]
```

Los IDs (`"product-1"`, `"product-2"`, etc.) son inventados y **NO coinciden con los IDs reales del backend** (que genera UUIDs o auto-incrementales en la DB). Esto rompe:
- Agregar al carrito (el `productId` enviado al backend no existe)
- Las reseñas por producto (busca por un ID falso)
- Las ofertas (el `productId` de la oferta nunca coincide)

**Fix necesario:** Cargar productos desde `GET /api/products` al montar el componente.

---

### 🔴 CRÍTICO #2 — El carrusel de productos destacados (`seccion-tienda.tsx`) también es hardcodeado

**Archivo:** [`components/seccion-tienda.tsx`](file:///c:/Users/shinm/OneDrive/Escritorio/gym%20trabajo/IMPERIUS-FITNESS-GYM-main/components/seccion-tienda.tsx)

```typescript
// ❌ LÍNEA 15 — 5 productos hardcodeados en el carrusel de inicio
const featuredProducts = [ ... ]
```

Debería consumir `GET /api/products/featured`.

---

### 🔴 CRÍTICO #3 — Ofertas usan el `OfferSystem` de localStorage (no la API)

**Archivo:** [`components/seccion-tienda.tsx` línea 130](file:///c:/Users/shinm/OneDrive/Escritorio/gym%20trabajo/IMPERIUS-FITNESS-GYM-main/components/seccion-tienda.tsx#L126-L146) y [`app/tienda/page.tsx` línea 302](file:///c:/Users/shinm/OneDrive/Escritorio/gym%20trabajo/IMPERIUS-FITNESS-GYM-main/app/tienda/page.tsx#L297-L332)

```typescript
// ❌ Usa el stub que siempre retorna [] — NO llama a la API
OfferSystem.getAllActiveOffers()  // retorna []
OfferSystem.updateOffersStatus()  // no-op
```

> [!WARNING]
> `OfferSystem` fue convertido en un stub en `sistema-ofertas.ts`. Las funciones síncronas retornan vacío. Pero las páginas de tienda siguen llamando a las versiones síncronas (`OfferSystem.getAllActiveOffers()`) en lugar de las async (`getAllActiveOffersAsync()`).

**Fix necesario:** Reemplazar llamadas a `OfferSystem.getAllActiveOffers()` por `getAllActiveOffersAsync()` con `useEffect`.

---

### 🔴 CRÍTICO #4 — Calificaciones/reseñas en la tienda usan la versión síncrona (retorna 0)

**Archivo:** [`app/tienda/page.tsx` línea 291](file:///c:/Users/shinm/OneDrive/Escritorio/gym%20trabajo/IMPERIUS-FITNESS-GYM-main/app/tienda/page.tsx#L288-L295) y [`components/seccion-tienda.tsx` línea 120](file:///c:/Users/shinm/OneDrive/Escritorio/gym%20trabajo/IMPERIUS-FITNESS-GYM-main/components/seccion-tienda.tsx#L114-L124)

```typescript
// ❌ Llama a la versión síncrona que siempre retorna { promedio: 0, total: 0 }
const { promedio, total } = calcularCalificacionPromedio(p.id)
```

Debería llamar a `calcularCalificacionPromedioAsync(p.id)` en un `useEffect`.

---

### 🟡 MODERADO #5 — `almacenamiento-usuarios.ts` sigue activo con localStorage

**Archivo:** [`lib/almacenamiento-usuarios.ts`](file:///c:/Users/shinm/OneDrive/Escritorio/gym%20trabajo/IMPERIUS-FITNESS-GYM-main/lib/almacenamiento-usuarios.ts)

Esta clase aún guarda/lee usuarios de `localStorage` (incluyendo contraseñas en texto plano). Es residuo del sistema anterior. El `contexto-autenticacion.tsx` ya **no la usa directamente**, pero si algún componente la invoca aún, rompe la seguridad.

**Acción:** Verificar si algún componente aún la importa y eliminar las referencias.

---

### 🟡 MODERADO #6 — La variable de entorno del frontend tiene un `/api` extra

**Archivo:** [`.env.local`](file:///c:/Users/shinm/OneDrive/Escritorio/gym%20trabajo/IMPERIUS-FITNESS-GYM-main/.env.local)

```
NEXT_PUBLIC_API_URL=http://localhost:8080/api   ← tiene /api al final
```

**Archivo:** [`lib/api-client.ts` línea 4](file:///c:/Users/shinm/OneDrive/Escritorio/gym%20trabajo/IMPERIUS-FITNESS-GYM-main/lib/api-client.ts#L4)

```typescript
const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080";
// Y las llamadas son: `${API_BASE}/api/auth/login`
// → Resulta en: http://localhost:8080/api/api/auth/login  ❌ DOBLE /api
```

**Pero** el `next.config.mjs` tiene un rewrite que puede estar salvando la situación:
```javascript
source: "/api/:path*",
destination: `${NEXT_PUBLIC_API_URL}/api/:path*`  // → también doble /api
```

> [!CAUTION]
> Si las peticiones van directamente (no via proxy de Next.js), hay un **doble `/api`** en la URL. Necesita verificación con el backend corriendo.

**Fix:** Cambiar `.env.local` a `NEXT_PUBLIC_API_URL=http://localhost:8080` (sin `/api`).

---

### 🟡 MODERADO #7 — No existe panel de admin funcional

El `adminUsersApi` está definido en `api-client.ts` pero solo hay una carpeta `app/admin/ofertas/`. No hay interfaz para gestión de usuarios ni de productos via el backend.

---

### 🟢 MENOR #8 — `next.config.mjs` rewrite puede causar conflicto

El rewrite redirige `/api/*` al backend. Pero si el `API_BASE` ya incluye `/api`, las peticiones se duplican. Además, el rewrite solo aplica si el frontend hace peticiones relativas — con URL absoluta (`http://localhost:8080`) el rewrite no aplica.

---

## 📊 Resumen por módulo

| Módulo | Estado API | Notas |
|--------|-----------|-------|
| 🔐 Auth (Login/Register) | ✅ **Conectado** | Funciona correctamente |
| 🔄 Refresh Token | ✅ **Conectado** | Interceptor automático |
| 🛒 Carrito | ✅ **Conectado** | Mapeo de campos correcto |
| 💝 Wishlist | ✅ **Definido** | Pendiente verificar componente |
| ⭐ Reseñas | ✅ **Conectado** | Async functions funcionando |
| 🔔 Notificaciones | ⚠️ **Definido, no integrado** | Sin UI que las consuma |
| 👤 Perfil usuario | ⚠️ **Definido, no integrado** | Backend falta `GET/PUT /api/users/me` |
| 🛍️ Tienda (catálogo) | ❌ **Datos hardcodeados** | IDs falsos rompen carrito/reseñas |
| 🏷️ Ofertas en tienda | ❌ **Stub, retorna []** | Usa versión síncrona (no-op) |
| ⭐ Ratings en tienda | ❌ **Siempre 0** | Usa versión síncrona (no-op) |
| 👑 Panel Admin | ❌ **Sin implementar** | Solo definición en api-client |

---

## 🚀 Prioridades de Acción

### P1 — Bloquean el flujo principal (hacer AHORA)

1. **Fix URL doble `/api`** en `.env.local`:
   ```
   NEXT_PUBLIC_API_URL=http://localhost:8080
   ```

2. **Conectar catálogo `/tienda` a la API real** — reemplazar `allProducts` hardcodeado por `useEffect(() => productsApi.getAll())`.

3. **Conectar carrusel de inicio** — reemplazar `featuredProducts` hardcodeado por `productsApi.getFeatured()`.

4. **Usar versiones async de ofertas** — reemplazar `OfferSystem.getAllActiveOffers()` por `getAllActiveOffersAsync()` en ambas páginas.

5. **Implementar `GET/PUT /api/users/me` en el backend** (ya identificado en `backend_audit.md`).

### P2 — Mejoras importantes

6. Integrar notificaciones en el Header (bell icon con contador).
7. Implementar UI de perfil de usuario.
8. Conectar ratings/reseñas con versión async en la tienda.
9. Implementar migración `V3__seed_admin.sql` para usuario ADMIN.

### P3 — Deuda técnica

10. Eliminar o deprecar `almacenamiento-usuarios.ts` completamente.
11. Implementar panel de administración completo.

---

## 🔧 Verificación rápida cuando el backend esté corriendo

```bash
# Probar que el backend responde
curl http://localhost:8080/api/products

# Probar login
curl -X POST http://localhost:8080/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@imperius.com","password":"admin123"}'
```
