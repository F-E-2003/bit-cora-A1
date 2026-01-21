// =====================================================
// REPOSITORIO BASE - MÉTODOS CRUD COMUNES
// =====================================================
import { query } from '../config/database.js';

/**
 * Clase base para repositorios
 * Proporciona operaciones CRUD comunes
 */
class BaseRepository {
  constructor(tableName, primaryKey = 'id') {
    this.tableName = tableName;
    this.primaryKey = primaryKey;
  }

  /**
   * Obtener todos los registros
   */
  async findAll(options = {}) {
    const { 
      where = {}, 
      orderBy = this.primaryKey, 
      order = 'ASC',
      limit,
      offset
    } = options;

    let sql = `SELECT * FROM ${this.tableName}`;
    const params = [];

    // Construir WHERE
    const whereKeys = Object.keys(where);
    if (whereKeys.length > 0) {
      const conditions = whereKeys.map(key => {
        params.push(where[key]);
        return `${key} = ?`;
      });
      sql += ` WHERE ${conditions.join(' AND ')}`;
    }

    // ORDER BY
    sql += ` ORDER BY ${orderBy} ${order}`;

    // LIMIT y OFFSET
    if (limit) {
      sql += ` LIMIT ${parseInt(limit)}`;
      if (offset) {
        sql += ` OFFSET ${parseInt(offset)}`;
      }
    }

    return await query(sql, params);
  }

  /**
   * Obtener registro por ID
   */
  async findById(id) {
    const sql = `SELECT * FROM ${this.tableName} WHERE ${this.primaryKey} = ?`;
    const results = await query(sql, [id]);
    return results[0] || null;
  }

  /**
   * Obtener registro por campo específico
   */
  async findBy(field, value) {
    const sql = `SELECT * FROM ${this.tableName} WHERE ${field} = ?`;
    const results = await query(sql, [value]);
    return results;
  }

  /**
   * Obtener un solo registro por campo
   */
  async findOneBy(field, value) {
    const sql = `SELECT * FROM ${this.tableName} WHERE ${field} = ? LIMIT 1`;
    const results = await query(sql, [value]);
    return results[0] || null;
  }

  /**
   * Crear nuevo registro
   */
  async create(data) {
    const keys = Object.keys(data);
    const values = Object.values(data);
    const placeholders = keys.map(() => '?').join(', ');

    const sql = `INSERT INTO ${this.tableName} (${keys.join(', ')}) VALUES (${placeholders})`;
    const result = await query(sql, values);

    // Retornar el registro creado
    return await this.findById(result.insertId);
  }

  /**
   * Actualizar registro
   */
  async update(id, data) {
    const keys = Object.keys(data);
    const values = Object.values(data);
    const setClause = keys.map(key => `${key} = ?`).join(', ');

    const sql = `UPDATE ${this.tableName} SET ${setClause} WHERE ${this.primaryKey} = ?`;
    await query(sql, [...values, id]);

    // Retornar el registro actualizado
    return await this.findById(id);
  }

  /**
   * Eliminar registro (soft delete si tiene campo 'activo')
   */
  async delete(id, soft = true) {
    if (soft) {
      // Soft delete
      const sql = `UPDATE ${this.tableName} SET activo = FALSE WHERE ${this.primaryKey} = ?`;
      await query(sql, [id]);
    } else {
      // Hard delete
      const sql = `DELETE FROM ${this.tableName} WHERE ${this.primaryKey} = ?`;
      await query(sql, [id]);
    }
    return true;
  }

  /**
   * Contar registros
   */
  async count(where = {}) {
    let sql = `SELECT COUNT(*) as total FROM ${this.tableName}`;
    const params = [];

    const whereKeys = Object.keys(where);
    if (whereKeys.length > 0) {
      const conditions = whereKeys.map(key => {
        params.push(where[key]);
        return `${key} = ?`;
      });
      sql += ` WHERE ${conditions.join(' AND ')}`;
    }

    const results = await query(sql, params);
    return results[0].total;
  }

  /**
   * Verificar si existe
   */
  async exists(id) {
    const sql = `SELECT COUNT(*) as count FROM ${this.tableName} WHERE ${this.primaryKey} = ?`;
    const results = await query(sql, [id]);
    return results[0].count > 0;
  }

  /**
   * Ejecutar query personalizado
   */
  async raw(sql, params = []) {
    return await query(sql, params);
  }
}

export default BaseRepository;
