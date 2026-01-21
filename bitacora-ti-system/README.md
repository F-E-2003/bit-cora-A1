# 🖥️ Sistema de Bitácora TI

Sistema web para registro de actividades de soporte técnico, generación de métricas y reportes.

## 📋 Descripción

El Sistema de Bitácora TI es una aplicación web corporativa diseñada para:

- ✅ Registrar soportes técnicos realizados al personal
- 📊 Visualizar estadísticas y KPIs en tiempo real
- 📈 Generar reportes en Excel y PDF
- 👥 Gestionar usuarios, áreas y catálogos
- 🔍 Filtrar y buscar información histórica

## 🏗️ Arquitectura

```
┌─────────────────┐     ┌─────────────────┐     ┌─────────────────┐
│                 │     │                 │     │                 │
│    Frontend     │────▶│    Backend      │────▶│    MySQL        │
│  React + Vite   │     │  Node + Express │     │    (XAMPP)      │
│                 │     │                 │     │                 │
└─────────────────┘     └─────────────────┘     └─────────────────┘
     :5173                   :3001                  :3306
```

## 🚀 Stack Tecnológico

### Frontend
- React 18+ con TypeScript
- Vite como bundler
- Tailwind CSS para estilos
- Recharts para gráficos
- Lucide React para iconos

### Backend
- Node.js 18+
- Express.js
- mysql2 (pool de conexiones)
- ExcelJS (reportes Excel)
- PDFMake (reportes PDF)

### Base de Datos
- MySQL 8.0+ / MariaDB 10.5+
- Corriendo en XAMPP

## ⚡ Inicio Rápido

### 1. Requisitos Previos

- Node.js 18 o superior
- XAMPP con MySQL corriendo
- Git (opcional)

### 2. Configurar Base de Datos

```bash
# 1. Abrir XAMPP y activar MySQL
# 2. Abrir phpMyAdmin o terminal MySQL
# 3. Ejecutar el script SQL:
mysql -u root < database/bitacora_ti.sql
```

### 3. Configurar Backend

```bash
cd backend

# Instalar dependencias
npm install

# Copiar configuración
cp .env.example .env

# Editar .env con tus datos de conexión
# (por defecto funciona con XAMPP sin contraseña)

# Iniciar servidor
npm run dev
```

### 4. Configurar Frontend

```bash
cd frontend

# Instalar dependencias
npm install

# Copiar configuración
cp .env.example .env

# Iniciar servidor de desarrollo
npm run dev
```

### 5. Acceder a la aplicación

- Frontend: http://localhost:5173
- API: http://localhost:3001/api
- Health check: http://localhost:3001/api/health

## 📁 Estructura del Proyecto

```
bitacora-ti-system/
├── database/           # Scripts SQL
├── backend/            # API REST Node.js
│   └── src/
│       ├── config/     # Configuración
│       ├── controllers/# Controladores
│       ├── routes/     # Rutas
│       ├── repositories/# Acceso a datos
│       ├── generators/ # Generadores PDF/Excel
│       ├── middlewares/# Middlewares
│       └── utils/      # Utilidades
├── frontend/           # App React
│   └── src/
│       ├── api/        # Servicios API
│       ├── components/ # Componentes
│       ├── pages/      # Páginas
│       ├── hooks/      # Custom hooks
│       └── types/      # TypeScript types
└── docs/               # Documentación
```

## 🔒 Consideraciones de Seguridad (ESET)

Este sistema está diseñado para funcionar en entornos con antivirus ESET:

- ❌ **NO** se escriben archivos temporales en disco
- ✅ Los reportes se generan **en memoria** (buffers)
- ✅ Se envían directamente al cliente como streams
- ✅ Esto evita falsos positivos del antivirus

## 📊 Endpoints de la API

### Dashboard
- `GET /api/dashboard` - Datos completos del dashboard
- `GET /api/dashboard/kpis` - Solo KPIs

### Soportes
- `GET /api/soportes` - Listar con filtros y paginación
- `POST /api/soportes` - Crear nuevo soporte
- `PUT /api/soportes/:id` - Actualizar soporte
- `DELETE /api/soportes/:id` - Eliminar soporte

### Catálogos
- `GET /api/usuarios` - Listar usuarios
- `GET /api/areas` - Listar áreas
- `GET /api/tipos-soporte` - Listar tipos de soporte
- `GET /api/tipos-equipo` - Listar tipos de equipo

### Reportes
- `GET /api/reportes/excel` - Descargar Excel
- `GET /api/reportes/pdf` - Descargar PDF
- `GET /api/reportes/mensual/excel` - Reporte mensual

## 🎨 Diseño Visual

- **Color Primario**: Terracota (#DD0610)
- **Fondo**: Gris claro (#F3F4F6)
- **Estilo**: Corporativo y limpio

## 👤 Usuarios por Defecto

Después de ejecutar el script SQL, tendrás estos usuarios:

| Usuario | Email | Rol |
|---------|-------|-----|
| Luis F. Delgado | luis.delgado@ladrillera.com | Técnico |
| Carlos Rodríguez | carlos.rodriguez@ladrillera.com | Administrador |

## 📝 Licencia

Proyecto interno - Ladrillera Meléndez

---

Desarrollado con ❤️ para el equipo de TI
