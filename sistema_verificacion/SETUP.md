# 🚀 SP Scan Pesado — Setup con Oracle Cloud

Este proyecto está integrado con **Oracle Cloud Autonomous Database**.

## 📋 Requisitos previos

1. **Node.js v18+** (descarga desde https://nodejs.org)
2. **Wallet de Oracle Cloud** (ya está en la carpeta `wallet/`)
3. **Usuario y contraseña** de tu base de datos Oracle

---

## ⚙️ Configuración inicial

### Paso 1: Copia el archivo `.env`

```bash
cp .env.example .env
```

### Paso 2: Edita `.env` con tus credenciales

Abre el archivo `.env` y reemplaza:

```env
DB_USER=ADMIN
DB_PASSWORD=TuContraseña123!
DB_SERVICE=y0ac2xszir01eo8h_high
WALLET_PASSWORD=
PORT=3000
```

**Opciones de servicio disponibles:**
- `y0ac2xszir01eo8h_high` — Alta prioridad
- `y0ac2xszir01eo8h_medium` — Prioridad media
- `y0ac2xszir01eo8h_low` — Baja prioridad
- `y0ac2xszir01eo8h_tp` — Transaction Processing
- `y0ac2xszir01eo8h_tpurgent` — TP Urgente

(Elige según tus necesidades)

### Paso 3: Instala dependencias

Las dependencias ya están instaladas, pero si necesitas reinstalar:

```bash
npm install
```

---

## 🎮 Ejecutar el servidor

### Modo desarrollo (con auto-reload)

```bash
npm run dev
```

### Modo producción

```bash
npm start
```

Deberías ver:

```
╔════════════════════════════════════════════╗
║  SP Scan Pesado - Sistema de Verificación ║
║  🚀 Servidor corriendo en puerto 3000         │
║  📍 http://localhost:3000                 │
╚════════════════════════════════════════════╝
```

---

## 🌐 Accede a la aplicación

Abre tu navegador en **http://localhost:3000**

### Prueba con estas credenciales

1. Ingresa el **correo** de un usuario en tu base de datos
2. Ingresa su **contraseña**
3. Selecciona el rol (**Administrador** o **Técnico**)

> ⚠️ Las credenciales se validan contra la tabla `usuarios` de Oracle

---

## 📡 Endpoints disponibles

### Autenticación
- **POST** `/api/login` — Valida usuario/contraseña
  ```json
  {
    "email": "usuario@ejemplo.com",
    "password": "tu_password"
  }
  ```

### Datos
- **GET** `/api/clientes` — Lista de clientes
- **GET** `/api/usuarios` — Lista de usuarios
- **GET** `/api/verificaciones` — Inspecciones recientes
- **GET** `/api/stats` — Estadísticas del dashboard

---

## 🗂️ Estructura de tablas esperadas en Oracle

El servidor espera estas tablas (ajusta los nombres según tu BD):

### `usuarios`
```sql
CREATE TABLE usuarios (
  id NUMBER PRIMARY KEY,
  nombre VARCHAR2(255),
  correo VARCHAR2(255) UNIQUE,
  contrasena VARCHAR2(255),
  rol VARCHAR2(50),
  activo NUMBER(1)
);
```

### `clientes`
```sql
CREATE TABLE clientes (
  id NUMBER PRIMARY KEY,
  razon_social VARCHAR2(255),
  rfc VARCHAR2(50),
  correo VARCHAR2(255),
  telefono VARCHAR2(20),
  activo NUMBER(1)
);
```

### `vehiculos`
```sql
CREATE TABLE vehiculos (
  id NUMBER PRIMARY KEY,
  placa VARCHAR2(20),
  serie VARCHAR2(50),
  activo NUMBER(1)
);
```

### `verificaciones`
```sql
CREATE TABLE verificaciones (
  id NUMBER PRIMARY KEY,
  folio VARCHAR2(50),
  unidad VARCHAR2(50),
  tecnico VARCHAR2(255),
  fecha DATE,
  resultado VARCHAR2(50)
);
```

### `notas`
```sql
CREATE TABLE notas (
  id NUMBER PRIMARY KEY,
  estado VARCHAR2(50)
);
```

> ℹ️ Si tus nombres de tablas/columnas son diferentes, edita `server.js`

---

## 🐛 Solución de problemas

### Error: "Cannot find module 'oracledb'"
```bash
npm install
```

### Error: "Credenciales inválidas"
- Verifica que el usuario existe en la BD
- Comprueba la contraseña
- Asegúrate de que está en la tabla `usuarios`

### Error: "Wallet location not found"
- Confirma que la carpeta `wallet/` exista en el proyecto
- Verifica que contiene `cwallet.sso`, `tnsnames.ora`, etc.

### El servidor no responde
- Comprueba la conexión a Internet (necesita acceso a Oracle Cloud)
- Verifica que el Host/IP de Oracle sea accesible desde tu red
- Mira los logs del servidor en la consola

---

## 📝 Notas de seguridad

⚠️ **IMPORTANTE:**

1. **Nunca** comitee el archivo `.env` con credenciales reales a Git
2. Añade `.env` al `.gitignore`:
   ```
   echo ".env" >> .gitignore
   ```
3. Las credenciales deben estar en variables de entorno en producción
4. Valida y sanitiza siempre los datos del cliente antes de usarlos en SQL

---

## 🆘 Soporte

Si tienes problemas:

1. Revisa los logs en la consola del servidor
2. Confirma que Oracle Cloud es accesible desde tu red
3. Verifica que el wallet esté en la carpeta correcta
4. Prueba conectando con SQL*Plus o SQL Developer primero

---

**¡Listo!** Tu sistema está integrado con Oracle Cloud. 🎉
