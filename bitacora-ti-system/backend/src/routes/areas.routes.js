// =====================================================
// RUTAS DE ÁREAS
// =====================================================
import { Router } from 'express';
import { areasController } from '../controllers/catalogos.controller.js';
import { areaValidations } from '../middlewares/validator.js';

const router = Router();

router.get('/', areasController.getAll);
router.get('/activas', areasController.getActivas);
router.get('/resumen', areasController.getResumen);
router.get('/:id', areasController.getById);
router.post('/', areaValidations.create, areasController.create);
router.put('/:id', areaValidations.update, areasController.update);
router.delete('/:id', areasController.delete);

export default router;
