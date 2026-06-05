# Auditoría Final: Bugs y Pendientes (Frontend ↔ Backend)

A continuación se detalla el análisis del proyecto actual y las deudas técnicas, bugs y elementos faltantes identificados tras completar las tareas hasta la T11.

## 🔴 Bugs Críticos y Endpoints Legacy (PHP)
Se encontraron componentes que aún están consumiendo endpoints antiguos en PHP en lugar del nuevo backend en Spring Boot. Esto causará fallos si el servidor PHP no está corriendo.

1. **Recuperación de Contraseña**
   - **Archivo:** `components/dialogo-recuperacion-contrasena.tsx`
   - **Problema:** Sigue haciendo peticiones `fetch` a `http://localhost/php/forgot-password.php`, `verify-code.php` y `update-password.php`.
   - **Solución:** Se deben crear los endpoints de recuperación en el backend de Spring Boot (ej. `POST /api/auth/forgot-password`) y actualizar el frontend para usar `api-client.ts`.

2. **Procesamiento de Pagos/Pedidos**
   - **Archivo:** `components/dialogo-pago.tsx`
   - **Problema:** Envía el pedido al endpoint legacy `http://localhost/php/send-order.php` en la línea 37 (`ORDER_ENDPOINT`).
   - **Solución:** Cambiar para usar la función `purchasesApi.create()` de `api-client.ts` que se conecta a `POST /api/purchases` del backend.

## 🟡 Funcionalidades Incompletas

1. **Gestión de Productos (Panel Admin)**
   - **Archivo:** `app/admin/productos/page.tsx`
   - **Detalle:** Se crearon las funciones en `api-client.ts` y la tabla para listar y borrar productos. Sin embargo, **faltan los formularios (Modales)** para crear un "Nuevo Producto" y "Editar" producto (hacer el `POST` y `PUT`).

2. **Gestión de Ventas / Pedidos (Panel Admin)**
   - **Archivo:** `app/admin/page.tsx` (Dashboard)
   - **Detalle:** En el dashboard de administrador, la tarjeta de ventas dice "(Proximamente)". El backend actual (`PurchaseController.java`) solo tiene el endpoint `GET /api/purchases` que devuelve el historial del usuario autenticado. 
   - **Solución:** Falta crear un endpoint en el backend (ej. `GET /api/admin/purchases`) que traiga todas las ventas, y conectarlo al frontend.

3. **Validación de Token de Sesión al Iniciar**
   - **Archivo:** `contexts/contexto-autenticacion.tsx`
   - **Detalle:** La sesión se restaura desde `localStorage.getItem("imperius_current_user")` de forma asíncrona pero asume que es válida solo si existe. Sería ideal implementar una verificación con `/api/users/me` al cargar la app para asegurar que el token sigue siendo válido en el servidor.

## 🔵 Recomendaciones Adicionales

*   **Seguridad:** En la tabla de usuarios del admin, el botón eliminar está deshabilitado para roles `ADMIN` en el frontend, pero es recomendable validar esto fuertemente en el backend (`AdminUserController.delete()`) para evitar que un admin se borre a sí mismo accidentalmente mediante una llamada directa a la API.
*   **Manejo de Imágenes:** El backend actual (`ProductController`) maneja URLs de imágenes como Strings. Si se planea subir imágenes directamente, faltaría implementar la subida multipart (ej. AWS S3 o almacenamiento local) tanto en el front como en el back.
