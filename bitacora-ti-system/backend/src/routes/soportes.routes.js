// =====================================================
// RUTAS DE SOPORTES
// =====================================================
import { Router } from 'express';
import soportesController from '../controllers/soportes.controller.js';
import { soporteValidations } from '../middlewares/validator.js';

const router = Router();

// GET /api/soportes - Listar soportes con filtros y paginación
router.get('/', soportesController.getAll);

// GET /api/soportes/recent - Actividad reciente
router.get('/recent', soportesController.getRecent);

// GET /api/soportes/:id - Obtener soporte por ID
router.get('/:id', soportesController.getById);

// POST /api/soportes - Crear nuevo soporte
router.post('/', soporteValidations.create, soportesController.create);

// PUT /api/soportes/:id - Actualizar soporte
router.put('/:id', soporteValidations.update, soportesController.update);

// DELETE /api/soportes/:id - Eliminar soporte
router.delete('/:id', soportesController.remove);

export default router;
