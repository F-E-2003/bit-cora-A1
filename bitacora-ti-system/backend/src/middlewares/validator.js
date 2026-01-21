// =====================================================
// MIDDLEWARE DE VALIDACIÓN
// =====================================================
import { validationResult, body, param, query } from 'express-validator';
import { validationErrorResponse } from '../utils/response.js';

/**
 * Middleware para procesar resultados de validación
 */
export const validate = (req, res, next) => {
  const errors = validationResult(req);
  
  if (!errors.isEmpty()) {
    const formattedErrors = errors.array().map(err => ({
      field: err.path,
      message: err.msg,
      value: err.value
    }));
    
    return validationErrorResponse(res, formattedErrors);
  }
  
  next();
};

// =====================================================
// VALIDACIONES PARA SOPORTES
// =====================================================
export const soporteValidations = {
  create: [
    body('usuario_id')
      .notEmpty().withMessage('El usuario es requerido')
      .isInt({ min: 1 }).withMessage('ID de usuario inválido'),
    
    body('area_id')
      .notEmpty().withMessage('El área es requerida')
      .isInt({ min: 1 }).withMessage('ID de área inválido'),
    
    body('tipo_soporte_id')
      .notEmpty().withMessage('El tipo de soporte es requerido')
      .isInt({ min: 1 }).withMessage('ID de tipo de soporte inválido'),
    
    body('tipo_equipo_id')
      .notEmpty().withMessage('El tipo de equipo es requerido')
      .isInt({ min: 1 }).withMessage('ID de tipo de equipo inválido'),
    
    body('descripcion')
      .notEmpty().withMessage('La descripción es requerida')
      .isLength({ min: 10, max: 2000 }).withMessage('La descripción debe tener entre 10 y 2000 caracteres'),
    
    body('tecnico_id')
      .optional()
      .isInt({ min: 1 }).withMessage('ID de técnico inválido'),
    
    validate
  ],
  
  update: [
    param('id')
      .isInt({ min: 1 }).withMessage('ID inválido'),
    
    body('descripcion')
      .optional()
      .isLength({ min: 10, max: 2000 }).withMessage('La descripción debe tener entre 10 y 2000 caracteres'),
    
    body('solucion')
      .optional()
      .isLength({ max: 2000 }).withMessage('La solución no puede exceder 2000 caracteres'),
    
    body('estado')
      .optional()
      .isIn(['pendiente', 'en_proceso', 'completado', 'cancelado']).withMessage('Estado inválido'),
    
    validate
  ]
};

// =====================================================
// VALIDACIONES PARA USUARIOS
// =====================================================
export const usuarioValidations = {
  create: [
    body('nombre')
      .notEmpty().withMessage('El nombre es requerido')
      .isLength({ min: 2, max: 100 }).withMessage('El nombre debe tener entre 2 y 100 caracteres')
      .trim(),
    
    body('apellido')
      .notEmpty().withMessage('El apellido es requerido')
      .isLength({ min: 2, max: 100 }).withMessage('El apellido debe tener entre 2 y 100 caracteres')
      .trim(),
    
    body('email')
      .notEmpty().withMessage('El email es requerido')
      .isEmail().withMessage('Email inválido')
      .normalizeEmail(),
    
    body('area_id')
      .notEmpty().withMessage('El área es requerida')
      .isInt({ min: 1 }).withMessage('ID de área inválido'),
    
    body('rol_id')
      .optional()
      .isInt({ min: 1 }).withMessage('ID de rol inválido'),
    
    body('cargo')
      .optional()
      .isLength({ max: 100 }).withMessage('El cargo no puede exceder 100 caracteres')
      .trim(),
    
    validate
  ],
  
  update: [
    param('id')
      .isInt({ min: 1 }).withMessage('ID inválido'),
    
    body('nombre')
      .optional()
      .isLength({ min: 2, max: 100 }).withMessage('El nombre debe tener entre 2 y 100 caracteres')
      .trim(),
    
    body('apellido')
      .optional()
      .isLength({ min: 2, max: 100 }).withMessage('El apellido debe tener entre 2 y 100 caracteres')
      .trim(),
    
    body('email')
      .optional()
      .isEmail().withMessage('Email inválido')
      .normalizeEmail(),
    
    body('activo')
      .optional()
      .isBoolean().withMessage('El valor de activo debe ser booleano'),
    
    validate
  ]
};

// =====================================================
// VALIDACIONES PARA ÁREAS
// =====================================================
export const areaValidations = {
  create: [
    body('nombre')
      .notEmpty().withMessage('El nombre es requerido')
      .isLength({ min: 2, max: 100 }).withMessage('El nombre debe tener entre 2 y 100 caracteres')
      .trim(),
    
    body('descripcion')
      .optional()
      .isLength({ max: 255 }).withMessage('La descripción no puede exceder 255 caracteres')
      .trim(),
    
    body('icono')
      .optional()
      .isLength({ max: 50 }).withMessage('El ícono no puede exceder 50 caracteres'),
    
    body('color')
      .optional()
      .matches(/^#[0-9A-Fa-f]{6}$/).withMessage('Color inválido (formato: #RRGGBB)'),
    
    validate
  ],
  
  update: [
    param('id')
      .isInt({ min: 1 }).withMessage('ID inválido'),
    
    body('nombre')
      .optional()
      .isLength({ min: 2, max: 100 }).withMessage('El nombre debe tener entre 2 y 100 caracteres')
      .trim(),
    
    body('activo')
      .optional()
      .isBoolean().withMessage('El valor de activo debe ser booleano'),
    
    validate
  ]
};

// =====================================================
// VALIDACIONES PARA TIPOS DE SOPORTE
// =====================================================
export const tipoSoporteValidations = {
  create: [
    body('nombre')
      .notEmpty().withMessage('El nombre es requerido')
      .isLength({ min: 2, max: 100 }).withMessage('El nombre debe tener entre 2 y 100 caracteres')
      .trim(),
    
    body('descripcion')
      .optional()
      .isLength({ max: 255 }).withMessage('La descripción no puede exceder 255 caracteres')
      .trim(),
    
    body('icono')
      .optional()
      .isLength({ max: 50 }).withMessage('El ícono no puede exceder 50 caracteres'),
    
    body('color')
      .optional()
      .matches(/^#[0-9A-Fa-f]{6}$/).withMessage('Color inválido (formato: #RRGGBB)'),
    
    validate
  ],
  
  update: [
    param('id')
      .isInt({ min: 1 }).withMessage('ID inválido'),
    
    body('activo')
      .optional()
      .isBoolean().withMessage('El valor de activo debe ser booleano'),
    
    validate
  ]
};

// =====================================================
// VALIDACIONES PARA TIPOS DE EQUIPO
// =====================================================
export const tipoEquipoValidations = {
  create: [
    body('nombre')
      .notEmpty().withMessage('El nombre es requerido')
      .isLength({ min: 2, max: 100 }).withMessage('El nombre debe tener entre 2 y 100 caracteres')
      .trim(),
    
    body('descripcion')
      .optional()
      .isLength({ max: 255 }).withMessage('La descripción no puede exceder 255 caracteres')
      .trim(),
    
    body('icono')
      .optional()
      .isLength({ max: 50 }).withMessage('El ícono no puede exceder 50 caracteres'),
    
    validate
  ],
  
  update: [
    param('id')
      .isInt({ min: 1 }).withMessage('ID inválido'),
    
    body('activo')
      .optional()
      .isBoolean().withMessage('El valor de activo debe ser booleano'),
    
    validate
  ]
};

// =====================================================
// VALIDACIONES PARA REPORTES
// =====================================================
export const reporteValidations = {
  generate: [
    query('fecha_inicio')
      .optional()
      .isISO8601().withMessage('Fecha de inicio inválida'),
    
    query('fecha_fin')
      .optional()
      .isISO8601().withMessage('Fecha de fin inválida'),
    
    query('tipo')
      .optional()
      .isIn(['diario', 'semanal', 'mensual', 'personalizado']).withMessage('Tipo de reporte inválido'),
    
    validate
  ]
};

// =====================================================
// VALIDACIÓN DE ID EN PARÁMETROS
// =====================================================
export const idParamValidation = [
  param('id')
    .isInt({ min: 1 }).withMessage('ID inválido'),
  validate
];

export default {
  validate,
  soporteValidations,
  usuarioValidations,
  areaValidations,
  tipoSoporteValidations,
  tipoEquipoValidations,
  reporteValidations,
  idParamValidation
};
