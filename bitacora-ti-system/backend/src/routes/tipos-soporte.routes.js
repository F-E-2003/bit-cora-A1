// =====================================================
// RUTAS DE TIPOS DE SOPORTE
// =====================================================
import { Router } from 'express';
import { tiposSoporteController } from '../controllers/catalogos.controller.js';
import { tipoSoporteValidations } from '../middlewares/validator.js';

const router = Router();

router.get('/', tiposSoporteController.getAll);
router.get('/activos', tiposSoporteController.getActivos);
router.get('/resumen', tiposSoporteController.getResumen);
router.get('/:id', tiposSoporteController.getById);
router.post('/', tipoSoporteValidations.create, tiposSoporteController.create);
router.put('/:id', tipoSoporteValidations.update, tiposSoporteController.update);
router.delete('/:id', tiposSoporteController.delete);

export default router;
