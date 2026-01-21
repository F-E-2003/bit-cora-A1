// =====================================================
// CONTROLADOR DE SOPORTES
// =====================================================
import soportesRepository from '../repositories/soportes.repository.js';
import { successResponse, createdResponse, notFoundResponse, paginatedResponse } from '../utils/response.js';
import { asyncHandler, NotFoundError } from '../middlewares/errorHandler.js';

/**
 * Obtener todos los soportes (con filtros y paginación)
 */
export const getAll = asyncHandler(async (req, res) => {
  const {
    page = 1,
    limit = 10,
    filtro,
    fecha_inicio,
    fecha_fin,
    area_id,
    tipo_soporte_id,
    tipo_equipo_id,
    tecnico_id,
    busqueda,
    orden = 'fecha_soporte',
    direccion = 'DESC'
  } = req.query;

  const result = await soportesRepository.findAllComplete({
    page: parseInt(page),
    limit: parseInt(limit),
    filtroTiempo: filtro,
    fechaInicio: fecha_inicio,
    fechaFin: fecha_fin,
    areaId: area_id,
    tipoSoporteId: tipo_soporte_id,
    tipoEquipoId: tipo_equipo_id,
    tecnicoId: tecnico_id,
    busqueda,
    orderBy: orden,
    order: direccion
  });

  return paginatedResponse(res, result.data, result.pagination);
});

/**
 * Obtener un soporte por ID
 */
export const getById = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const soporte = await soportesRepository.findByIdComplete(id);
  
  if (!soporte) {
    throw new NotFoundError('Soporte');
  }
  
  return successResponse(res, soporte);
});

/**
 * Crear nuevo soporte
 */
export const create = asyncHandler(async (req, res) => {
  const {
    usuario_id,
    tecnico_id,
    area_id,
    tipo_soporte_id,
    tipo_equipo_id,
    descripcion,
    solucion,
    observaciones,
    estado = 'completado',
    prioridad = 'media'
  } = req.body;

  // Usar técnico por defecto si no se especifica (ID 1 = primer técnico)
  const tecnicoFinal = tecnico_id || 1;

  const nuevoSoporte = await soportesRepository.create({
    usuario_id,
    tecnico_id: tecnicoFinal,
    area_id,
    tipo_soporte_id,
    tipo_equipo_id,
    descripcion,
    solucion: solucion || null,
    observaciones: observaciones || null,
    estado,
    prioridad
  });

  // Obtener el soporte con información completa
  const soporteCompleto = await soportesRepository.findByIdComplete(nuevoSoporte.id);

  return createdResponse(res, soporteCompleto, 'Soporte registrado exitosamente');
});

/**
 * Actualizar soporte
 */
export const update = asyncHandler(async (req, res) => {
  const { id } = req.params;
  
  // Verificar que existe
  const existe = await soportesRepository.exists(id);
  if (!existe) {
    throw new NotFoundError('Soporte');
  }

  const datosActualizados = {};
  const camposPermitidos = [
    'usuario_id', 'tecnico_id', 'area_id', 'tipo_soporte_id', 
    'tipo_equipo_id', 'descripcion', 'solucion', 'observaciones',
    'estado', 'prioridad'
  ];

  camposPermitidos.forEach(campo => {
    if (req.body[campo] !== undefined) {
      datosActualizados[campo] = req.body[campo];
    }
  });

  await soportesRepository.update(id, datosActualizados);
  const soporteActualizado = await soportesRepository.findByIdComplete(id);

  return successResponse(res, soporteActualizado, 'Soporte actualizado exitosamente');
});

/**
 * Eliminar soporte (soft delete)
 */
export const remove = asyncHandler(async (req, res) => {
  const { id } = req.params;
  
  const existe = await soportesRepository.exists(id);
  if (!existe) {
    throw new NotFoundError('Soporte');
  }

  // Hard delete para soportes (no tienen campo activo)
  await soportesRepository.delete(id, false);

  return successResponse(res, null, 'Soporte eliminado exitosamente');
});

/**
 * Obtener actividad reciente
 */
export const getRecent = asyncHandler(async (req, res) => {
  const limit = parseInt(req.query.limit) || 10;
  const actividad = await soportesRepository.getRecentActivity(limit);
  return successResponse(res, actividad);
});

export default {
  getAll,
  getById,
  create,
  update,
  remove,
  getRecent
};
