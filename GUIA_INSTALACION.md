# Guía Definitiva de Instalación y Ejecución 🚀

¡Hola equipo! Esta guía está diseñada "con plastilina" para que cualquier compañero pueda descargar el proyecto, configurarlo en su máquina y tenerlo corriendo en minutos sin dolores de cabeza. 

El proyecto consta de dos partes principales:
1. **El Backend (Carpeta `gym`)**: Hecho en Java con Spring Boot y conectado a MySQL.
2. **El Frontend (Carpeta `IMPERIUS-FITNESS-GYM-main`)**: Hecho en Next.js (React).

---

## 🛠️ 1. Requisitos Previos (Lo que debes tener instalado)

Antes de hacer nada, asegúrate de tener instalados los siguientes programas en tu computadora:

- **Java 17**: El backend está compilado para Java 17. Puedes verificar tu versión abriendo una terminal y escribiendo `java -version`.
- **Node.js (Versión 18 o superior)**: Necesario para correr el frontend. Verifica tu versión con `node -v`.
- **MySQL (Versión 8.x recomendada)**: La base de datos. Debes tener tu usuario y contraseña de MySQL a la mano.
- **Git**: Para clonar el repositorio y manejar versiones.

---

## 🗄️ 2. Configuración de la Base de Datos (MySQL)

Flyway (nuestra herramienta de migraciones) creará las tablas e insertará los datos de prueba automáticamente, pero **TÚ debes crear la base de datos vacía primero**.

1. Abre tu gestor de MySQL favorito (MySQL Workbench, DBeaver, o la consola).
2. Ejecuta el siguiente comando para crear la base de datos limpia:
   ```sql
   CREATE DATABASE imperius_gym;
   ```
*(Nota: Si alguna vez la base de datos se corrompe en tu entorno local, solo ejecuta `DROP DATABASE imperius_gym;` y vuélvela a crear).*

---

## ⚙️ 3. Configuración y Ejecución del Backend (`gym`)

Dado que cada persona tiene una contraseña de MySQL diferente o puertos diferentes, **NO vamos a modificar el archivo `application.yml` directamente**. En lugar de eso, usaremos Variables de Entorno.

### Paso 3.1: Configurar Variables de Entorno

El backend está configurado para leer ciertas variables de tu sistema. Si no las pones, tomará valores por defecto. 

En la raíz de la carpeta `gym`, crea un archivo llamado `.env` (solo `.env`, sin nombre antes del punto) e incluye lo siguiente, cambiando los valores según tu máquina:

```env
# Configuración de Base de Datos
DB_HOST=localhost
DB_PORT=3306
DB_NAME=imperius_gym
DB_USER=root
DB_PASSWORD=tu_contraseña_aqui # <--- ¡Cámbialo por tu clave de MySQL!

# Configuración de Correo (Opcional para pruebas locales rápidas)
MAIL_USERNAME=imperiusfitnessgym@gmail.com
MAIL_PASSWORD=aqui_va_el_app_password

# Seguridad
JWT_SECRET=imperius-gym-super-secret-key-change-in-production-2024-x9z8y7
CORS_ORIGINS=http://localhost:3000
```
*(Nota: El archivo `.env` normalmente no se sube a GitHub para no filtrar contraseñas).*

### Paso 3.2: Ejecutar el Backend

1. Abre una terminal y navega hasta la carpeta del backend:
   ```bash
   cd gym
   ```
2. Ejecuta el backend usando el Wrapper de Maven (esto descargará Maven y las dependencias automáticamente si es la primera vez):
   
   **En Windows:**
   ```bash
   .\mvnw.cmd spring-boot:run
   ```
   **En Mac/Linux:**
   ```bash
   ./mvnw spring-boot:run
   ```

3. Verás muchas letras en la consola. Sabrás que todo fue exitoso cuando veas algo como: `Tomcat initialized with port 8080 (http)`. ¡Tu backend ya está escuchando peticiones en `http://localhost:8080`!

---

## 💻 4. Configuración y Ejecución del Frontend (`IMPERIUS-FITNESS-GYM-main`)

Ahora vamos a prender la interfaz gráfica.

### Paso 4.1: Instalar dependencias

1. Abre **otra ventana** de terminal (para no cerrar la del backend) y navega a la carpeta del frontend:
   ```bash
   cd IMPERIUS-FITNESS-GYM-main
   ```
2. Instala todas las librerías necesarias con el siguiente comando:
   ```bash
   npm install
   ```
   *(Esto creará una carpeta enorme llamada `node_modules`. Puede tardar un par de minutos).*

### Paso 4.2: Variables de Entorno del Frontend

En la raíz de la carpeta `IMPERIUS-FITNESS-GYM-main`, asegúrate de tener un archivo llamado `.env.local` con la ruta de nuestro backend:

```env
NEXT_PUBLIC_API_URL=http://localhost:8080
```

### Paso 4.3: Iniciar el servidor Frontend

En la misma terminal, ejecuta:
```bash
npm run dev
```

Sabrás que está listo cuando te diga que el servidor inició en `http://localhost:3000`.

---

## 🎉 5. ¡A probar!

1. Abre tu navegador favorito.
2. Ingresa a [http://localhost:3000](http://localhost:3000).
3. ¡Deberías ver la tienda del gimnasio cargada y conectada con la base de datos!
4. Puedes intentar iniciar sesión con el **administrador** que configuramos en los scripts de migración:
   - **Correo:** `admin@imperius.com`
   - **Contraseña:** `Admin123!`

¡Éxitos con el desarrollo equipo! 💪🏋️‍♂️
