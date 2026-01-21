# 📁 Estructura del Proyecto - Sistema de Bitácora TI

```
bitacora-ti-system/
│
├── 📁 database/
│   ├── bitacora_ti.sql           # Script SQL completo (creación + seed)
│   └── migrations/               # Migraciones futuras
│       └── .gitkeep
│
├── 📁 backend/                   # API REST Node.js + Express
│   ├── package.json
│   ├── .env.example
│   ├── .env                      # Variables de entorno (no commitear)
│   │
│   ├── 📁 src/
│   │   ├── index.js              # Entry point del servidor
│   │   ├── app.js                # Configuración de Express
│   │   │
│   │   ├── 📁 config/
│   │   │   ├── database.js       # Configuración de MySQL (pool)
│   │   │   ├── cors.js           # Configuración de CORS
│   │   │   └── constants.js      # Constantes del sistema
│   │   │
│   │   ├── 📁 routes/            # Definición de rutas
│   │   │   ├── index.js          # Agregador de rutas
│   │   │   ├── soportes.routes.js
│   │   │   ├── usuarios.routes.js
│   │   │   ├── areas.routes.js
│   │   │   ├── tipos-soporte.routes.js
│   │   │   ├── tipos-equipo.routes.js
│   │   │   ├── dashboard.routes.js
│   │   │   └── reportes.routes.js
│   │   │
│   │   ├── 📁 controllers/       # Lógica de controladores
│   │   │   ├── soportes.controller.js
│   │   │   ├── usuarios.controller.js
│   │   │   ├── areas.controller.js
│   │   │   ├── tipos-soporte.controller.js
│   │   │   ├── tipos-equipo.controller.js
│   │   │   ├── dashboard.controller.js
│   │   │   └── reportes.controller.js
│   │   │
│   │   ├── 📁 services/          # Lógica de negocio
│   │   │   ├── soportes.service.js
│   │   │   ├── usuarios.service.js
│   │   │   ├── areas.service.js
│   │   │   ├── tipos-soporte.service.js
│   │   │   ├── tipos-equipo.service.js
│   │   │   ├── dashboard.service.js
│   │   │   └── reportes.service.js
│   │   │
│   │   ├── 📁 repositories/      # Acceso a datos
│   │   │   ├── base.repository.js
│   │   │   ├── soportes.repository.js
│   │   │   ├── usuarios.repository.js
│   │   │   ├── areas.repository.js
│   │   │   ├── tipos-soporte.repository.js
│   │   │   ├── tipos-equipo.repository.js
│   │   │   └── dashboard.repository.js
│   │   │
│   │   ├── 📁 middlewares/       # Middlewares
│   │   │   ├── errorHandler.js   # Manejo global de errores
│   │   │   ├── validator.js      # Validación de datos
│   │   │   ├── auth.js           # Autenticación (futuro)
│   │   │   └── logger.js         # Logging de requests
│   │   │
│   │   ├── 📁 utils/             # Utilidades
│   │   │   ├── response.js       # Formateo de respuestas
│   │   │   ├── pagination.js     # Helpers de paginación
│   │   │   ├── dateUtils.js      # Utilidades de fechas
│   │   │   └── validators.js     # Validaciones comunes
│   │   │
│   │   └── 📁 generators/        # Generadores de reportes (streams)
│   │       ├── excel.generator.js  # Generación Excel en memoria
│   │       └── pdf.generator.js    # Generación PDF en memoria
│   │
│   └── 📁 tests/                 # Tests (futuro)
│       └── .gitkeep
│
├── 📁 frontend/                  # React + Vite + TypeScript
│   ├── package.json
│   ├── vite.config.ts
│   ├── tsconfig.json
│   ├── tailwind.config.js
│   ├── postcss.config.js
│   ├── index.html
│   ├── .env.example
│   ├── .env
│   │
│   ├── 📁 public/
│   │   ├── favicon.ico
│   │   └── logo.svg
│   │
│   └── 📁 src/
│       ├── main.tsx              # Entry point
│       ├── App.tsx               # Componente principal
│       ├── index.css             # Estilos globales + Tailwind
│       │
│       ├── 📁 api/               # Capa de servicios API
│       │   ├── axios.config.ts   # Configuración de Axios
│       │   ├── api.ts            # Cliente API centralizado
│       │   ├── soportes.api.ts
│       │   ├── usuarios.api.ts
│       │   ├── areas.api.ts
│       │   ├── tipos-soporte.api.ts
│       │   ├── tipos-equipo.api.ts
│       │   ├── dashboard.api.ts
│       │   └── reportes.api.ts
│       │
│       ├── 📁 components/        # Componentes reutilizables
│       │   ├── 📁 ui/            # Componentes base UI
│       │   │   ├── Button.tsx
│       │   │   ├── Input.tsx
│       │   │   ├── Select.tsx
│       │   │   ├── Modal.tsx
│       │   │   ├── Table.tsx
│       │   │   ├── Pagination.tsx
│       │   │   ├── Badge.tsx
│       │   │   ├── Card.tsx
│       │   │   ├── DatePicker.tsx
│       │   │   ├── SearchInput.tsx
│       │   │   ├── FilterTabs.tsx
│       │   │   ├── LoadingSpinner.tsx
│       │   │   └── Toast.tsx
│       │   │
│       │   ├── 📁 layout/        # Componentes de layout
│       │   │   ├── Navbar.tsx
│       │   │   ├── Sidebar.tsx
│       │   │   └── MainLayout.tsx
│       │   │
│       │   ├── 📁 dashboard/     # Componentes del dashboard
│       │   │   ├── KPICard.tsx
│       │   │   ├── BarChart.tsx
│       │   │   ├── PieChart.tsx
│       │   │   ├── RecentActivity.tsx
│       │   │   └── StatsCard.tsx
│       │   │
│       │   ├── 📁 forms/         # Formularios
│       │   │   ├── NuevoSoporteForm.tsx
│       │   │   ├── NuevoUsuarioForm.tsx
│       │   │   ├── NuevaAreaForm.tsx
│       │   │   ├── NuevoTipoSoporteForm.tsx
│       │   │   └── NuevoTipoEquipoForm.tsx
│       │   │
│       │   └── 📁 tables/        # Tablas específicas
│       │       ├── SoportesTable.tsx
│       │       ├── UsuariosTable.tsx
│       │       ├── AreasTable.tsx
│       │       └── TiposSoporteTable.tsx
│       │
│       ├── 📁 pages/             # Páginas/Vistas
│       │   ├── Dashboard.tsx
│       │   ├── Bitacora.tsx
│       │   ├── NuevoSoporte.tsx
│       │   ├── Reportes.tsx
│       │   ├── 📁 admin/
│       │   │   ├── AdminPanel.tsx
│       │   │   ├── GestionUsuarios.tsx
│       │   │   ├── GestionAreas.tsx
│       │   │   ├── GestionTiposSoporte.tsx
│       │   │   └── GestionTiposEquipo.tsx
│       │   └── NotFound.tsx
│       │
│       ├── 📁 hooks/             # Custom hooks
│       │   ├── useApi.ts
│       │   ├── usePagination.ts
│       │   ├── useFilters.ts
│       │   ├── useModal.ts
│       │   └── useToast.ts
│       │
│       ├── 📁 context/           # Context providers
│       │   ├── AuthContext.tsx
│       │   └── ToastContext.tsx
│       │
│       ├── 📁 types/             # TypeScript types
│       │   ├── index.ts
│       │   ├── soporte.types.ts
│       │   ├── usuario.types.ts
│       │   ├── area.types.ts
│       │   ├── tipo-soporte.types.ts
│       │   ├── tipo-equipo.types.ts
│       │   └── api.types.ts
│       │
│       ├── 📁 utils/             # Utilidades
│       │   ├── constants.ts
│       │   ├── formatters.ts
│       │   ├── validators.ts
│       │   └── colors.ts
│       │
│       └── 📁 styles/            # Estilos adicionales
│           └── themes.ts
│
├── 📁 docs/                      # Documentación
│   ├── API.md                    # Documentación de API
│   ├── DEPLOYMENT.md             # Guía de despliegue
│   └── DEVELOPMENT.md            # Guía de desarrollo
│
├── .gitignore
├── README.md
└── ESTRUCTURA.md                 # Este archivo
```

## 📌 Notas Importantes

### Backend (Node.js + Express)
- **Arquitectura de capas**: Routes → Controllers → Services → Repositories
- **Generación de reportes**: Todo en memoria (streams/buffers) para evitar bloqueos de ESET
- **Pool de conexiones**: Usa `mysql2` con pool para mejor rendimiento
- **Validación**: Validación estricta en cada capa

### Frontend (React + Vite + TypeScript)
- **Componentes UI**: Siguiendo el diseño de los mockups (Terracota #DD0610)
- **Capa de API**: Centralizada con Axios
- **Estado**: React hooks + Context API (sin Redux para mantenerlo simple)
- **Gráficos**: Recharts para las visualizaciones

### Base de Datos (MySQL)
- **Relaciones**: Todas las tablas están normalizadas con FK
- **Índices**: Optimizados para las consultas de reportes y filtros
- **Vistas**: Vistas preconstruidas para estadísticas comunes
- **Triggers**: Generación automática de números de ticket e iniciales

### Consideraciones de Seguridad (ESET)
- ❌ NO escribir archivos temporales
- ✅ Generar todo en memoria (Buffer/Stream)
- ✅ Enviar directamente como descarga al cliente
