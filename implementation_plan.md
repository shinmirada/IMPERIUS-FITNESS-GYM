# Plan de Integración: Frontend ↔ Backend REST API

Este plan detalla los pasos técnicos y arquitectónicos necesarios para conectar el frontend existente con el backend Spring Boot que ha sido verificado y corregido en el puerto `8080`.

---

## 1. Configuración de Entorno y Cliente de Red (HTTP)
- **Definir Variables de Entorno**:
  * Configurar la URL del backend en el archivo de configuración del frontend (ej. `.env` o `.env.local`): `VITE_API_URL=http://localhost:8080/api` o `NEXT_PUBLIC_API_URL=http://localhost:8080/api`.
- **Configurar Cliente HTTP (Axios / Fetch)**:
  * Crear una instancia base del cliente configurando la URL base (`baseURL`) y el soporte para cookies/credenciales si es necesario (`withCredentials: true`).
  * Centralizar el manejo de cabeceras comunes (como `Content-Type: application/json`).

---

## 2. Gestión de Seguridad y Ciclo de Vida del JWT
- **Lógica de Autenticación**:
  * Guardar el Access Token y el Refresh Token obtenidos en `POST /api/auth/login` (en memoria, cookies seguras o almacenamiento local según la estrategia del frontend).
- **Interceptores de Peticiones**:
  * Añadir un interceptor para inyectar automáticamente la cabecera `Authorization: Bearer <token>` en cada solicitud HTTP saliente que no sea pública.
- **Interceptores de Respuestas (Manejo de 401 Unauthorized)**:
  * Detectar respuestas `401` de tokens expirados.
  * Implementar el mecanismo de reintento automático: llamar a `POST /api/auth/refresh` con el token correspondiente para obtener un nuevo par de tokens y re-ejecutar la petición original de manera silenciosa para el usuario.
  * Redirigir al login en caso de que el refresco falle (limpiando credenciales).

---

## 3. Reemplazo de Servicios Mock por Llamadas Reales
Migrar los componentes y pantallas que actualmente consumen datos de prueba (mocks locales) para que utilicen el cliente HTTP real.

### Módulo de Autenticación y Perfil
* Conectar formularios de login, registro, recuperación de contraseña y actualización de perfil a `/api/auth/**` y `/api/users/me` (GET y PUT).

### Catálogo de Productos y Ofertas
* Conectar las cuadrículas de productos a `GET /api/products` (público).
* Conectar el banner y secciones de promociones a `GET /api/offers/active`.
* Obtener detalles del producto individual con sus ofertas activas aplicadas a través de `GET /api/products/{id}`.

### Carrito y Lista de Deseos (Wishlist)
* Reemplazar el estado del carrito en memoria del frontend para sincronizarlo dinámicamente con el servidor en `/api/cart` (agregar, actualizar y borrar elementos).
* Sincronizar la lista de deseos mediante `/api/wishlist` para reflejar estados guardados por el usuario.

### Reseñas y Notificaciones
* Cargar reseñas en la ficha del producto desde `GET /api/reviews/product/{productId}` y permitir crear nuevas mediante `POST /api/reviews`.
* Mostrar alertas o notificaciones de nuevas promociones consumiendo `/api/notifications`.

---

## 4. Normalización del Manejo de Respuestas y Errores
- **Estructura Estándar de Respuesta**:
  * El backend siempre retorna la estructura de datos envuelta en `ApiResponse`:
    ```json
    {
      "success": true,
      "message": "Mensaje informativo",
      "data": { ... }
    }
    ```
  * Configurar el frontend para resolver las promesas y retornar directamente el campo `.data` cuando `.success` sea verdadero.
- **Captura Global de Excepciones**:
  * Mapear errores de validación de campos (código 400), credenciales inválidas (401), y recursos duplicados para mostrarlos visualmente al usuario de forma clara en la interfaz (mensajes toasts, modales o alertas debajo de cada campo).

---

## 5. Panel de Administración (ADMIN)
- **Gestión de Productos**:
  * Pantallas de creación y edición (con formularios multipart/form-data o JSON con imágenes) conectadas a los endpoints con restricciones `POST/PUT/DELETE /api/products/**`.
- **Gestión de Ofertas**:
  * Interfaz de creación de promociones conectada a `POST /api/offers`.
- **Gestión de Usuarios**:
  * Conectar el panel de administración a `GET /api/admin/users`, `GET /api/admin/users/{id}` y `DELETE /api/admin/users/{id}` para posibilitar la moderación de cuentas.

---

## 6. Plan de Verificación y Pruebas del Flujo Completo
1. **Flujo de Usuario Común**:
   - Registro de usuario nuevo $\rightarrow$ Login $\rightarrow$ Ver catálogo y agregar productos al carrito $\rightarrow$ Completar compra $\rightarrow$ Validar vaciado automático del carrito e historial de compras.
2. **Flujo de Ofertas y Notificaciones**:
   - Crear oferta desde panel de administración $\rightarrow$ Validar generación e inserción del descuento $\rightarrow$ Comprobar recepción de la notificación correspondiente en el panel del usuario que tuviera el producto en su lista de deseos.
