// =====================================================
// RUTAS DE TIPOS DE EQUIPO
// =====================================================
import { Router } from 'express';
import { tiposEquipoController } from '../controllers/catalogos.controller.js';
import { tipoEquipoValidations } from '../middlewares/validator.js';

const router = Router();

router.get('/', tiposEquipoController.getAll);
router.get('/activos', tiposEquipoController.getActivos);
router.get('/resumen', tiposEquipoController.getResumen);
router.get('/:id', tiposEquipoController.getById);
router.post('/', tipoEquipoValidations.create, tiposEquipoController.create);
router.put('/:id', tipoEquipoValidations.update, tiposEquipoController.update);
router.delete('/:id', tiposEquipoController.delete);

export default router;
