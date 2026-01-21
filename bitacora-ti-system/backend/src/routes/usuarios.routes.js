// =====================================================
// RUTAS DE USUARIOS
// =====================================================
import { Router } from 'express';
import { usuariosController } from '../controllers/catalogos.controller.js';
import { usuarioValidations } from '../middlewares/validator.js';

const router = Router();

router.get('/', usuariosController.getAll);
router.get('/search', usuariosController.search);
router.get('/tecnicos', usuariosController.getTecnicos);
router.get('/:id', usuariosController.getById);
router.post('/', usuarioValidations.create, usuariosController.create);
router.put('/:id', usuarioValidations.update, usuariosController.update);
router.delete('/:id', usuariosController.delete);

export default router;
