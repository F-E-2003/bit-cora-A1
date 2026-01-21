// =====================================================
// CONTROLADOR DE USUARIOS
// =====================================================
import usuariosRepository from '../repositories/usuarios.repository.js';
import { successResponse, createdResponse, paginatedResponse } from '../utils/response.js';
import { asyncHandler, NotFoundError, ValidationError } from '../middlewares/errorHandler.js';

export const usuariosController = {
  getAll: asyncHandler(async (req, res) => {
    const { page = 1, limit = 10, activo, area_id, rol_id, busqueda } = req.query;
    
    const result = await usuariosRepository.findAllComplete({
      page: parseInt(page),
      limit: parseInt(limit),
      activo: activo !== undefined ? activo === 'true' : undefined,
      areaId: area_id,
      rolId: rol_id,
      busqueda
    });

    return paginatedResponse(res, result.data, result.pagination);
  }),

  getById: asyncHandler(async (req, res) => {
    const usuario = await usuariosRepository.findByIdComplete(req.params.id);
    if (!usuario) throw new NotFoundError('Usuario');
    return successResponse(res, usuario);
  }),

  create: asyncHandler(async (req, res) => {
    const { nombre, apellido, email, area_id, rol_id = 3, cargo, telefono } = req.body;

    // Verificar email único
    if (await usuariosRepository.emailExists(email)) {
      throw new ValidationError([{ field: 'email', message: 'El email ya está registrado' }]);
    }

    const usuario = await usuariosRepository.create({
      nombre, apellido, email, area_id, rol_id, cargo, telefono, activo: true
    });

    return createdResponse(res, usuario, 'Usuario creado exitosamente');
  }),

  update: asyncHandler(async (req, res) => {
    const { id } = req.params;
    
    if (!await usuariosRepository.exists(id)) {
      throw new NotFoundError('Usuario');
    }

    // Verificar email único si se está actualizando
    if (req.body.email && await usuariosRepository.emailExists(req.body.email, id)) {
      throw new ValidationError([{ field: 'email', message: 'El email ya está registrado' }]);
    }

    const usuario = await usuariosRepository.update(id, req.body);
    return successResponse(res, usuario, 'Usuario actualizado exitosamente');
  }),

  delete: asyncHandler(async (req, res) => {
    const { id } = req.params;
    if (!await usuariosRepository.exists(id)) throw new NotFoundError('Usuario');
    await usuariosRepository.delete(id, true); // Soft delete
    return successResponse(res, null, 'Usuario desactivado exitosamente');
  }),

  getTecnicos: asyncHandler(async (req, res) => {
    const tecnicos = await usuariosRepository.getTecnicos();
    return successResponse(res, tecnicos);
  }),

  search: asyncHandler(async (req, res) => {
    const { q, limit = 10 } = req.query;
    if (!q || q.length < 2) return successResponse(res, []);
    const usuarios = await usuariosRepository.search(q, parseInt(limit));
    return successResponse(res, usuarios);
  })
};

// =====================================================
// CONTROLADOR DE ÁREAS
// =====================================================
import areasRepository from '../repositories/areas.repository.js';

export const areasController = {
  getAll: asyncHandler(async (req, res) => {
    const { page = 1, limit = 20, activo, busqueda, orden = 'nombre' } = req.query;
    
    const result = await areasRepository.findAllWithStats({
      page: parseInt(page),
      limit: parseInt(limit),
      activo: activo !== undefined ? activo === 'true' : undefined,
      busqueda,
      orderBy: orden
    });

    return paginatedResponse(res, result.data, result.pagination);
  }),

  getById: asyncHandler(async (req, res) => {
    const area = await areasRepository.findById(req.params.id);
    if (!area) throw new NotFoundError('Área');
    return successResponse(res, area);
  }),

  getActivas: asyncHandler(async (req, res) => {
    const areas = await areasRepository.getActivas();
    return successResponse(res, areas);
  }),

  create: asyncHandler(async (req, res) => {
    const { nombre, descripcion, icono, color } = req.body;

    if (await areasRepository.nombreExists(nombre)) {
      throw new ValidationError([{ field: 'nombre', message: 'El nombre ya existe' }]);
    }

    const area = await areasRepository.create({ nombre, descripcion, icono, color, activo: true });
    return createdResponse(res, area, 'Área creada exitosamente');
  }),

  update: asyncHandler(async (req, res) => {
    const { id } = req.params;
    
    if (!await areasRepository.exists(id)) throw new NotFoundError('Área');

    if (req.body.nombre && await areasRepository.nombreExists(req.body.nombre, id)) {
      throw new ValidationError([{ field: 'nombre', message: 'El nombre ya existe' }]);
    }

    const area = await areasRepository.update(id, req.body);
    return successResponse(res, area, 'Área actualizada exitosamente');
  }),

  delete: asyncHandler(async (req, res) => {
    const { id } = req.params;
    if (!await areasRepository.exists(id)) throw new NotFoundError('Área');
    await areasRepository.delete(id, true);
    return successResponse(res, null, 'Área desactivada exitosamente');
  }),

  getResumen: asyncHandler(async (req, res) => {
    const resumen = await areasRepository.getResumen();
    return successResponse(res, resumen);
  })
};

// =====================================================
// CONTROLADOR DE TIPOS DE SOPORTE
// =====================================================
import tiposSoporteRepository from '../repositories/tipos-soporte.repository.js';

export const tiposSoporteController = {
  getAll: asyncHandler(async (req, res) => {
    const { page = 1, limit = 20, activo, busqueda, orden = 'nombre' } = req.query;
    
    const result = await tiposSoporteRepository.findAllWithStats({
      page: parseInt(page),
      limit: parseInt(limit),
      activo: activo !== undefined ? activo === 'true' : undefined,
      busqueda,
      orderBy: orden
    });

    return paginatedResponse(res, result.data, result.pagination);
  }),

  getById: asyncHandler(async (req, res) => {
    const tipo = await tiposSoporteRepository.findById(req.params.id);
    if (!tipo) throw new NotFoundError('Tipo de soporte');
    return successResponse(res, tipo);
  }),

  getActivos: asyncHandler(async (req, res) => {
    const tipos = await tiposSoporteRepository.getActivos();
    return successResponse(res, tipos);
  }),

  create: asyncHandler(async (req, res) => {
    const { nombre, descripcion, icono, color } = req.body;

    if (await tiposSoporteRepository.nombreExists(nombre)) {
      throw new ValidationError([{ field: 'nombre', message: 'El nombre ya existe' }]);
    }

    const tipo = await tiposSoporteRepository.create({ nombre, descripcion, icono, color, activo: true });
    return createdResponse(res, tipo, 'Tipo de soporte creado exitosamente');
  }),

  update: asyncHandler(async (req, res) => {
    const { id } = req.params;
    
    if (!await tiposSoporteRepository.exists(id)) throw new NotFoundError('Tipo de soporte');

    if (req.body.nombre && await tiposSoporteRepository.nombreExists(req.body.nombre, id)) {
      throw new ValidationError([{ field: 'nombre', message: 'El nombre ya existe' }]);
    }

    const tipo = await tiposSoporteRepository.update(id, req.body);
    return successResponse(res, tipo, 'Tipo de soporte actualizado exitosamente');
  }),

  delete: asyncHandler(async (req, res) => {
    const { id } = req.params;
    if (!await tiposSoporteRepository.exists(id)) throw new NotFoundError('Tipo de soporte');
    await tiposSoporteRepository.delete(id, true);
    return successResponse(res, null, 'Tipo de soporte desactivado exitosamente');
  }),

  getResumen: asyncHandler(async (req, res) => {
    const resumen = await tiposSoporteRepository.getResumen();
    return successResponse(res, resumen);
  })
};

// =====================================================
// CONTROLADOR DE TIPOS DE EQUIPO
// =====================================================
import tiposEquipoRepository from '../repositories/tipos-equipo.repository.js';

export const tiposEquipoController = {
  getAll: asyncHandler(async (req, res) => {
    const { page = 1, limit = 20, activo, busqueda, orden = 'nombre' } = req.query;
    
    const result = await tiposEquipoRepository.findAllWithStats({
      page: parseInt(page),
      limit: parseInt(limit),
      activo: activo !== undefined ? activo === 'true' : undefined,
      busqueda,
      orderBy: orden
    });

    return paginatedResponse(res, result.data, result.pagination);
  }),

  getById: asyncHandler(async (req, res) => {
    const tipo = await tiposEquipoRepository.findById(req.params.id);
    if (!tipo) throw new NotFoundError('Tipo de equipo');
    return successResponse(res, tipo);
  }),

  getActivos: asyncHandler(async (req, res) => {
    const tipos = await tiposEquipoRepository.getActivos();
    return successResponse(res, tipos);
  }),

  create: asyncHandler(async (req, res) => {
    const { nombre, descripcion, icono } = req.body;

    if (await tiposEquipoRepository.nombreExists(nombre)) {
      throw new ValidationError([{ field: 'nombre', message: 'El nombre ya existe' }]);
    }

    const tipo = await tiposEquipoRepository.create({ nombre, descripcion, icono, activo: true });
    return createdResponse(res, tipo, 'Tipo de equipo creado exitosamente');
  }),

  update: asyncHandler(async (req, res) => {
    const { id } = req.params;
    
    if (!await tiposEquipoRepository.exists(id)) throw new NotFoundError('Tipo de equipo');

    if (req.body.nombre && await tiposEquipoRepository.nombreExists(req.body.nombre, id)) {
      throw new ValidationError([{ field: 'nombre', message: 'El nombre ya existe' }]);
    }

    const tipo = await tiposEquipoRepository.update(id, req.body);
    return successResponse(res, tipo, 'Tipo de equipo actualizado exitosamente');
  }),

  delete: asyncHandler(async (req, res) => {
    const { id } = req.params;
    if (!await tiposEquipoRepository.exists(id)) throw new NotFoundError('Tipo de equipo');
    await tiposEquipoRepository.delete(id, true);
    return successResponse(res, null, 'Tipo de equipo desactivado exitosamente');
  }),

  getResumen: asyncHandler(async (req, res) => {
    const resumen = await tiposEquipoRepository.getResumen();
    return successResponse(res, resumen);
  })
};
