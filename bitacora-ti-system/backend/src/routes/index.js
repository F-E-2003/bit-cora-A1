// =====================================================
// AGREGADOR DE RUTAS
// =====================================================
import { Router } from 'express';
import dashboardRoutes from './dashboard.routes.js';
import soportesRoutes from './soportes.routes.js';
import usuariosRoutes from './usuarios.routes.js';
import areasRoutes from './areas.routes.js';
import tiposSoporteRoutes from './tipos-soporte.routes.js';
import tiposEquipoRoutes from './tipos-equipo.routes.js';
import reportesRoutes from './reportes.routes.js';

const router = Router();

// Health check
router.get('/health', (req, res) => {
  res.json({
    success: true,
    message: 'API Sistema de Bitácora TI',
    version: '1.0.0',
    timestamp: new Date().toISOString()
  });
});

// Montar rutas
router.use('/dashboard', dashboardRoutes);
router.use('/soportes', soportesRoutes);
router.use('/usuarios', usuariosRoutes);
router.use('/areas', areasRoutes);
router.use('/tipos-soporte', tiposSoporteRoutes);
router.use('/tipos-equipo', tiposEquipoRoutes);
router.use('/reportes', reportesRoutes);

export default router;
