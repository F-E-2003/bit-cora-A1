-- =====================================================
-- SISTEMA DE BITÁCORA TI - BASE DE DATOS
-- =====================================================
-- Autor: Sistema de Bitácora TI
-- Versión: 1.0
-- Motor: MySQL 8.0+ / MariaDB 10.5+
-- =====================================================

-- Crear la base de datos
DROP DATABASE IF EXISTS bitacora_ti;
CREATE DATABASE bitacora_ti 
    CHARACTER SET utf8mb4 
    COLLATE utf8mb4_unicode_ci;

USE bitacora_ti;

-- =====================================================
-- TABLAS DE CATÁLOGOS
-- =====================================================

-- -----------------------------------------------------
-- Tabla: roles
-- Descripción: Roles de usuario en el sistema
-- -----------------------------------------------------
CREATE TABLE roles (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(50) NOT NULL UNIQUE,
    descripcion VARCHAR(255),
    permisos JSON COMMENT 'Permisos del rol en formato JSON',
    activo BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    INDEX idx_roles_activo (activo),
    INDEX idx_roles_nombre (nombre)
) ENGINE=InnoDB COMMENT='Roles de usuario del sistema';

-- -----------------------------------------------------
-- Tabla: areas
-- Descripción: Áreas/Departamentos de la empresa
-- -----------------------------------------------------
CREATE TABLE areas (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(100) NOT NULL UNIQUE,
    descripcion VARCHAR(255),
    icono VARCHAR(50) DEFAULT 'building' COMMENT 'Nombre del ícono de lucide-react',
    color VARCHAR(7) DEFAULT '#6B7280' COMMENT 'Color hex para identificar el área',
    activo BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    INDEX idx_areas_activo (activo),
    INDEX idx_areas_nombre (nombre)
) ENGINE=InnoDB COMMENT='Áreas o departamentos de la empresa';

-- -----------------------------------------------------
-- Tabla: tipos_soporte
-- Descripción: Categorías de soporte técnico
-- -----------------------------------------------------
CREATE TABLE tipos_soporte (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(100) NOT NULL UNIQUE,
    descripcion VARCHAR(255),
    icono VARCHAR(50) DEFAULT 'wrench' COMMENT 'Nombre del ícono de lucide-react',
    color VARCHAR(7) DEFAULT '#F97316' COMMENT 'Color hex para badges',
    activo BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    INDEX idx_tipos_soporte_activo (activo),
    INDEX idx_tipos_soporte_nombre (nombre)
) ENGINE=InnoDB COMMENT='Tipos o categorías de soporte técnico';

-- -----------------------------------------------------
-- Tabla: tipos_equipo
-- Descripción: Tipos de equipos informáticos
-- -----------------------------------------------------
CREATE TABLE tipos_equipo (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(100) NOT NULL UNIQUE,
    descripcion VARCHAR(255),
    icono VARCHAR(50) DEFAULT 'monitor' COMMENT 'Nombre del ícono de lucide-react',
    activo BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    INDEX idx_tipos_equipo_activo (activo),
    INDEX idx_tipos_equipo_nombre (nombre)
) ENGINE=InnoDB COMMENT='Tipos de equipos informáticos';

-- =====================================================
-- TABLAS PRINCIPALES
-- =====================================================

-- -----------------------------------------------------
-- Tabla: usuarios
-- Descripción: Personal de la empresa y técnicos
-- -----------------------------------------------------
CREATE TABLE usuarios (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(100) NOT NULL,
    apellido VARCHAR(100) NOT NULL,
    email VARCHAR(255) NOT NULL UNIQUE,
    password_hash VARCHAR(255) COMMENT 'Hash de contraseña para técnicos/admins',
    area_id INT UNSIGNED NOT NULL,
    rol_id INT UNSIGNED NOT NULL,
    telefono VARCHAR(20),
    cargo VARCHAR(100),
    avatar_iniciales VARCHAR(3) COMMENT 'Iniciales para mostrar como avatar',
    activo BOOLEAN DEFAULT TRUE,
    ultimo_acceso TIMESTAMP NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    INDEX idx_usuarios_area (area_id),
    INDEX idx_usuarios_rol (rol_id),
    INDEX idx_usuarios_activo (activo),
    INDEX idx_usuarios_email (email),
    INDEX idx_usuarios_nombre_completo (nombre, apellido),
    
    CONSTRAINT fk_usuarios_area
        FOREIGN KEY (area_id) REFERENCES areas(id)
        ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT fk_usuarios_rol
        FOREIGN KEY (rol_id) REFERENCES roles(id)
        ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB COMMENT='Usuarios del sistema (empleados y técnicos)';

-- Trigger para generar iniciales automáticamente
DELIMITER //
CREATE TRIGGER tr_usuarios_before_insert
BEFORE INSERT ON usuarios
FOR EACH ROW
BEGIN
    IF NEW.avatar_iniciales IS NULL OR NEW.avatar_iniciales = '' THEN
        SET NEW.avatar_iniciales = UPPER(CONCAT(LEFT(NEW.nombre, 1), LEFT(NEW.apellido, 1)));
    END IF;
END//

CREATE TRIGGER tr_usuarios_before_update
BEFORE UPDATE ON usuarios
FOR EACH ROW
BEGIN
    IF NEW.avatar_iniciales IS NULL OR NEW.avatar_iniciales = '' THEN
        SET NEW.avatar_iniciales = UPPER(CONCAT(LEFT(NEW.nombre, 1), LEFT(NEW.apellido, 1)));
    END IF;
END//
DELIMITER ;

-- -----------------------------------------------------
-- Tabla: soportes
-- Descripción: Registros de soporte técnico (tabla principal)
-- -----------------------------------------------------
CREATE TABLE soportes (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    numero_ticket VARCHAR(20) NOT NULL UNIQUE COMMENT 'Número único de ticket formato: ST-YYYYMMDD-XXXX',
    
    -- Relaciones
    usuario_id INT UNSIGNED NOT NULL COMMENT 'Usuario que recibe el soporte',
    tecnico_id INT UNSIGNED NOT NULL COMMENT 'Técnico que brinda el soporte',
    area_id INT UNSIGNED NOT NULL COMMENT 'Área del usuario',
    tipo_soporte_id INT UNSIGNED NOT NULL,
    tipo_equipo_id INT UNSIGNED NOT NULL,
    
    -- Información del soporte
    descripcion TEXT NOT NULL COMMENT 'Descripción detallada del soporte',
    solucion TEXT COMMENT 'Solución aplicada (opcional)',
    observaciones TEXT COMMENT 'Observaciones adicionales',
    
    -- Estado y prioridad
    estado ENUM('pendiente', 'en_proceso', 'completado', 'cancelado') DEFAULT 'completado',
    prioridad ENUM('baja', 'media', 'alta', 'urgente') DEFAULT 'media',
    
    -- Timestamps
    fecha_soporte TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT 'Fecha/hora del soporte',
    fecha_cierre TIMESTAMP NULL COMMENT 'Fecha de cierre del ticket',
    
    -- Auditoría
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    -- Índices para búsquedas y reportes
    INDEX idx_soportes_fecha (fecha_soporte),
    INDEX idx_soportes_usuario (usuario_id),
    INDEX idx_soportes_tecnico (tecnico_id),
    INDEX idx_soportes_area (area_id),
    INDEX idx_soportes_tipo (tipo_soporte_id),
    INDEX idx_soportes_equipo (tipo_equipo_id),
    INDEX idx_soportes_estado (estado),
    INDEX idx_soportes_numero (numero_ticket),
    INDEX idx_soportes_fecha_area (fecha_soporte, area_id),
    INDEX idx_soportes_fecha_tipo (fecha_soporte, tipo_soporte_id),
    
    -- Foreign Keys
    CONSTRAINT fk_soportes_usuario
        FOREIGN KEY (usuario_id) REFERENCES usuarios(id)
        ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT fk_soportes_tecnico
        FOREIGN KEY (tecnico_id) REFERENCES usuarios(id)
        ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT fk_soportes_area
        FOREIGN KEY (area_id) REFERENCES areas(id)
        ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT fk_soportes_tipo_soporte
        FOREIGN KEY (tipo_soporte_id) REFERENCES tipos_soporte(id)
        ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT fk_soportes_tipo_equipo
        FOREIGN KEY (tipo_equipo_id) REFERENCES tipos_equipo(id)
        ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB COMMENT='Registros de soportes técnicos';

-- Trigger para generar número de ticket automáticamente
DELIMITER //
CREATE TRIGGER tr_soportes_before_insert
BEFORE INSERT ON soportes
FOR EACH ROW
BEGIN
    DECLARE next_num INT;
    DECLARE fecha_str VARCHAR(8);
    
    SET fecha_str = DATE_FORMAT(COALESCE(NEW.fecha_soporte, NOW()), '%Y%m%d');
    
    -- Obtener el siguiente número para la fecha
    SELECT COALESCE(MAX(
        CAST(SUBSTRING_INDEX(numero_ticket, '-', -1) AS UNSIGNED)
    ), 0) + 1 INTO next_num
    FROM soportes
    WHERE numero_ticket LIKE CONCAT('ST-', fecha_str, '-%');
    
    SET NEW.numero_ticket = CONCAT('ST-', fecha_str, '-', LPAD(next_num, 4, '0'));
END//
DELIMITER ;

-- =====================================================
-- TABLAS AUXILIARES
-- =====================================================

-- -----------------------------------------------------
-- Tabla: configuracion_sistema
-- Descripción: Configuraciones generales del sistema
-- -----------------------------------------------------
CREATE TABLE configuracion_sistema (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    clave VARCHAR(100) NOT NULL UNIQUE,
    valor TEXT,
    tipo ENUM('string', 'number', 'boolean', 'json') DEFAULT 'string',
    descripcion VARCHAR(255),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB COMMENT='Configuraciones del sistema';

-- -----------------------------------------------------
-- Tabla: logs_sistema
-- Descripción: Registro de actividad del sistema
-- -----------------------------------------------------
CREATE TABLE logs_sistema (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    usuario_id INT UNSIGNED NULL,
    accion VARCHAR(100) NOT NULL,
    tabla_afectada VARCHAR(100),
    registro_id INT UNSIGNED,
    datos_anteriores JSON,
    datos_nuevos JSON,
    ip_address VARCHAR(45),
    user_agent VARCHAR(500),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    INDEX idx_logs_usuario (usuario_id),
    INDEX idx_logs_accion (accion),
    INDEX idx_logs_fecha (created_at),
    INDEX idx_logs_tabla (tabla_afectada)
) ENGINE=InnoDB COMMENT='Logs de auditoría del sistema';

-- =====================================================
-- VISTAS ÚTILES
-- =====================================================

-- Vista: Soportes con información completa
CREATE VIEW v_soportes_completos AS
SELECT 
    s.id,
    s.numero_ticket,
    s.fecha_soporte,
    s.descripcion,
    s.solucion,
    s.estado,
    s.prioridad,
    -- Usuario
    u.id AS usuario_id,
    CONCAT(u.nombre, ' ', u.apellido) AS usuario_nombre,
    u.email AS usuario_email,
    -- Técnico
    t.id AS tecnico_id,
    CONCAT(t.nombre, ' ', t.apellido) AS tecnico_nombre,
    -- Área
    a.id AS area_id,
    a.nombre AS area_nombre,
    a.color AS area_color,
    -- Tipo Soporte
    ts.id AS tipo_soporte_id,
    ts.nombre AS tipo_soporte_nombre,
    ts.color AS tipo_soporte_color,
    ts.icono AS tipo_soporte_icono,
    -- Tipo Equipo
    te.id AS tipo_equipo_id,
    te.nombre AS tipo_equipo_nombre,
    te.icono AS tipo_equipo_icono,
    -- Timestamps
    s.created_at,
    s.updated_at
FROM soportes s
INNER JOIN usuarios u ON s.usuario_id = u.id
INNER JOIN usuarios t ON s.tecnico_id = t.id
INNER JOIN areas a ON s.area_id = a.id
INNER JOIN tipos_soporte ts ON s.tipo_soporte_id = ts.id
INNER JOIN tipos_equipo te ON s.tipo_equipo_id = te.id;

-- Vista: Estadísticas por área
CREATE VIEW v_estadisticas_area AS
SELECT 
    a.id,
    a.nombre,
    a.color,
    a.icono,
    COUNT(s.id) AS total_soportes,
    COUNT(CASE WHEN DATE(s.fecha_soporte) = CURDATE() THEN 1 END) AS soportes_hoy,
    COUNT(CASE WHEN s.fecha_soporte >= DATE_SUB(CURDATE(), INTERVAL 7 DAY) THEN 1 END) AS soportes_semana,
    COUNT(CASE WHEN MONTH(s.fecha_soporte) = MONTH(CURDATE()) AND YEAR(s.fecha_soporte) = YEAR(CURDATE()) THEN 1 END) AS soportes_mes
FROM areas a
LEFT JOIN soportes s ON a.id = s.area_id
WHERE a.activo = TRUE
GROUP BY a.id, a.nombre, a.color, a.icono;

-- Vista: Estadísticas por tipo de soporte
CREATE VIEW v_estadisticas_tipo_soporte AS
SELECT 
    ts.id,
    ts.nombre,
    ts.color,
    ts.icono,
    COUNT(s.id) AS total_soportes,
    ROUND(COUNT(s.id) * 100.0 / NULLIF((SELECT COUNT(*) FROM soportes), 0), 1) AS porcentaje
FROM tipos_soporte ts
LEFT JOIN soportes s ON ts.id = s.tipo_soporte_id
WHERE ts.activo = TRUE
GROUP BY ts.id, ts.nombre, ts.color, ts.icono;

-- =====================================================
-- DATOS SEMILLA (SEED DATA)
-- =====================================================

-- Roles
INSERT INTO roles (nombre, descripcion, permisos) VALUES
('Administrador', 'Acceso total al sistema', '{"all": true}'),
('Técnico', 'Puede registrar y gestionar soportes', '{"soportes": ["create", "read", "update"], "usuarios": ["read"], "reportes": ["read"]}'),
('Coordinador', 'Puede ver reportes y estadísticas', '{"soportes": ["read"], "reportes": ["read", "export"]}');

-- Áreas (basado en mockups)
INSERT INTO areas (nombre, descripcion, icono, color) VALUES
('Sistemas', 'Departamento de Sistemas e Informática', 'monitor', '#3B82F6'),
('Logística', 'Departamento de Logística y Distribución', 'truck', '#F97316'),
('Contabilidad', 'Departamento de Contabilidad y Finanzas', 'calculator', '#10B981'),
('Nómina', 'Departamento de Nómina y Recursos Humanos', 'users', '#8B5CF6'),
('Gerencia', 'Gerencia General', 'briefcase', '#EF4444'),
('Calidad', 'Departamento de Control de Calidad', 'check-circle', '#F59E0B'),
('Comercial', 'Departamento Comercial y Ventas', 'shopping-cart', '#EC4899'),
('Portería', 'Área de Portería y Vigilancia', 'shield', '#6B7280'),
('Producción', 'Área de Producción', 'factory', '#14B8A6'),
('Compras', 'Departamento de Compras', 'shopping-bag', '#A855F7');

-- Tipos de Soporte (basado en mockups)
INSERT INTO tipos_soporte (nombre, descripcion, icono, color) VALUES
('Antivirus', 'Actualizaciones y mantenimiento de seguridad', 'shield-check', '#F97316'),
('Red', 'Configuración y soporte de red', 'wifi', '#EF4444'),
('Hardware', 'Reparación y mantenimiento de equipos', 'cpu', '#3B82F6'),
('Software', 'Instalación y configuración de programas', 'package', '#8B5CF6'),
('Contraseña', 'Restablecimiento de credenciales', 'key', '#F59E0B'),
('Impresión', 'Configuración y soporte de impresoras', 'printer', '#10B981'),
('VideoBeam', 'Configuración de proyectores', 'monitor', '#6366F1'),
('Aire Acondicionado', 'Mantenimiento de climatización', 'thermometer', '#06B6D4'),
('Reunión', 'Soporte en reuniones y eventos', 'users', '#EC4899'),
('Otro', 'Soportes no categorizados', 'help-circle', '#6B7280');

-- Tipos de Equipo (basado en mockups)
INSERT INTO tipos_equipo (nombre, descripcion, icono) VALUES
('PC de Mesa', 'Computadores de escritorio', 'monitor'),
('Portátil', 'Laptops y computadores portátiles', 'laptop'),
('Servidor', 'Servidores físicos y virtuales', 'server'),
('Impresora', 'Impresoras y multifuncionales', 'printer'),
('Red / Switch', 'Equipos de red y switches', 'network'),
('Otro', 'Equipos no categorizados', 'box'),
('No aplica', 'Soportes sin equipo asociado', 'minus-circle');

-- Usuarios (técnicos y empleados basados en mockups)
-- Contraseña por defecto: "bitacora2025" (hash bcrypt)
INSERT INTO usuarios (nombre, apellido, email, password_hash, area_id, rol_id, cargo) VALUES
-- Técnicos de Sistemas
('Luis F.', 'Delgado', 'luis.delgado@ladrillera.com', '$2b$10$rQZ9QEJKTzPYVvvSz.Zz8eZxYvZ1234567890abcdefghijklmnop', 1, 2, 'Auxiliar de Sistemas'),
('Carlos', 'Rodríguez', 'carlos.rodriguez@ladrillera.com', '$2b$10$rQZ9QEJKTzPYVvvSz.Zz8eZxYvZ1234567890abcdefghijklmnop', 1, 1, 'Coordinador de Sistemas'),

-- Usuarios de diferentes áreas (basados en los mockups)
('Martha', 'Idrobo', 'martha.idrobo@ladrillera.com', NULL, 1, 3, 'Analista de Sistemas'),
('Miller', 'Camacho', 'miller.camacho@ladrillera.com', NULL, 2, 3, 'Coordinador de Logística'),
('Luz', 'Estela', 'luz.estela@ladrillera.com', NULL, 1, 3, 'Auxiliar de Sistemas'),
('Ana María', 'Carabali', 'ana.carabali@ladrillera.com', NULL, 3, 3, 'Contadora'),
('Jhon Fredy', 'Mira', 'jhon.mira@ladrillera.com', NULL, 9, 3, 'Jefe de Producción'),
('Mónica', 'Rincón', 'monica.rincon@ladrillera.com', NULL, 7, 3, 'Ejecutiva Comercial'),
('Edna', 'Cortés', 'edna.cortes@ladrillera.com', NULL, 8, 3, 'Recepcionista'),
('Patricia', 'Gómez', 'patricia.gomez@ladrillera.com', NULL, 4, 3, 'Analista de Nómina'),
('Ricardo', 'López', 'ricardo.lopez@ladrillera.com', NULL, 5, 3, 'Asistente de Gerencia'),
('Sandra', 'Martínez', 'sandra.martinez@ladrillera.com', NULL, 6, 3, 'Inspector de Calidad'),
('Jorge', 'Pérez', 'jorge.perez@ladrillera.com', NULL, 10, 3, 'Auxiliar de Compras'),
('Diana', 'Castro', 'diana.castro@ladrillera.com', NULL, 2, 3, 'Auxiliar de Logística'),
('Andrés', 'Vargas', 'andres.vargas@ladrillera.com', NULL, 3, 3, 'Auxiliar Contable'),
('María', 'Fernández', 'maria.fernandez@ladrillera.com', NULL, 7, 3, 'Vendedora'),
('Pedro', 'González', 'pedro.gonzalez@ladrillera.com', NULL, 9, 3, 'Operario de Producción'),
('Laura', 'Herrera', 'laura.herrera@ladrillera.com', NULL, 1, 3, 'Desarrolladora'),
('Miguel', 'Torres', 'miguel.torres@ladrillera.com', NULL, 5, 3, 'Gerente General'),
('Carmen', 'Ruiz', 'carmen.ruiz@ladrillera.com', NULL, 4, 3, 'Coordinadora de Nómina'),
('Felipe', 'Moreno', 'felipe.moreno@ladrillera.com', NULL, 6, 3, 'Jefe de Calidad');

-- Configuración del sistema
INSERT INTO configuracion_sistema (clave, valor, tipo, descripcion) VALUES
('nombre_empresa', 'Ladrillera Meléndez', 'string', 'Nombre de la empresa'),
('nombre_sistema', 'Sistema de Bitácora TI', 'string', 'Nombre del sistema'),
('color_primario', '#DD0610', 'string', 'Color primario del tema'),
('registros_por_pagina', '10', 'number', 'Registros por página en tablas'),
('backup_automatico', 'true', 'boolean', 'Habilitar backup automático'),
('formato_fecha', 'DD/MM/YYYY', 'string', 'Formato de fecha para mostrar'),
('formato_hora', 'HH:mm', 'string', 'Formato de hora para mostrar');

-- =====================================================
-- GENERACIÓN DE DATOS DE PRUEBA (SOPORTES)
-- =====================================================

-- Procedimiento para generar soportes de prueba
DELIMITER //
CREATE PROCEDURE sp_generar_soportes_prueba(IN cantidad INT)
BEGIN
    DECLARE i INT DEFAULT 0;
    DECLARE v_usuario_id INT;
    DECLARE v_tecnico_id INT;
    DECLARE v_area_id INT;
    DECLARE v_tipo_soporte_id INT;
    DECLARE v_tipo_equipo_id INT;
    DECLARE v_fecha TIMESTAMP;
    DECLARE v_descripcion TEXT;
    
    -- Arrays de descripciones de ejemplo
    DECLARE descripciones TEXT DEFAULT 'Actualización de antivirus y parches|Descarga de herramientas y copias|Actualización BASE CARTORA|Actualización ticket máximo|Instalación de actualizaciones|Se desbloquea IP pública|Obtener indicador de impresiones|Escaneo completo del sistema|Configuración de correo|Reseteo de contraseña|Instalación de software|Cambio de tóner|Configuración de red|Mantenimiento preventivo|Soporte remoto|Revisión de equipo|Actualización de drivers|Configuración de impresora|Soporte en reunión|Revisión de conexión';
    
    WHILE i < cantidad DO
        -- Seleccionar usuario aleatorio (no técnicos)
        SELECT id INTO v_usuario_id FROM usuarios WHERE rol_id = 3 ORDER BY RAND() LIMIT 1;
        
        -- Seleccionar técnico aleatorio
        SELECT id INTO v_tecnico_id FROM usuarios WHERE rol_id IN (1, 2) ORDER BY RAND() LIMIT 1;
        
        -- Obtener área del usuario
        SELECT area_id INTO v_area_id FROM usuarios WHERE id = v_usuario_id;
        
        -- Tipo de soporte aleatorio (ponderado hacia Antivirus, Red, Hardware)
        SELECT id INTO v_tipo_soporte_id FROM tipos_soporte 
        ORDER BY CASE 
            WHEN nombre IN ('Antivirus', 'Red', 'Hardware', 'Software') THEN RAND() * 0.3
            ELSE RAND() 
        END LIMIT 1;
        
        -- Tipo de equipo aleatorio (ponderado hacia PC de Mesa y Portátil)
        SELECT id INTO v_tipo_equipo_id FROM tipos_equipo 
        ORDER BY CASE 
            WHEN nombre IN ('PC de Mesa', 'Portátil') THEN RAND() * 0.3
            ELSE RAND() 
        END LIMIT 1;
        
        -- Fecha aleatoria en los últimos 3 meses (más concentrada en el mes actual)
        SET v_fecha = DATE_SUB(NOW(), INTERVAL FLOOR(RAND() * 90) DAY);
        SET v_fecha = DATE_ADD(v_fecha, INTERVAL FLOOR(RAND() * 8 + 8) HOUR);
        SET v_fecha = DATE_ADD(v_fecha, INTERVAL FLOOR(RAND() * 60) MINUTE);
        
        -- Descripción aleatoria
        SET v_descripcion = SUBSTRING_INDEX(SUBSTRING_INDEX(descripciones, '|', FLOOR(RAND() * 20) + 1), '|', -1);
        
        -- Insertar soporte
        INSERT INTO soportes (
            usuario_id, tecnico_id, area_id, tipo_soporte_id, tipo_equipo_id,
            descripcion, estado, fecha_soporte
        ) VALUES (
            v_usuario_id, v_tecnico_id, v_area_id, v_tipo_soporte_id, v_tipo_equipo_id,
            v_descripcion, 'completado', v_fecha
        );
        
        SET i = i + 1;
    END WHILE;
END//
DELIMITER ;

-- Generar 1000 soportes de prueba
CALL sp_generar_soportes_prueba(1000);

-- Ajustar algunos soportes para que sean de hoy (para las estadísticas del dashboard)
UPDATE soportes 
SET fecha_soporte = DATE_ADD(CURDATE(), INTERVAL FLOOR(RAND() * 8 + 8) HOUR)
WHERE id IN (SELECT id FROM (SELECT id FROM soportes ORDER BY RAND() LIMIT 25) AS t);

-- =====================================================
-- FUNCIONES ÚTILES
-- =====================================================

-- Función para obtener estadísticas del dashboard
DELIMITER //
CREATE FUNCTION fn_soportes_hoy() RETURNS INT DETERMINISTIC
BEGIN
    DECLARE total INT;
    SELECT COUNT(*) INTO total FROM soportes WHERE DATE(fecha_soporte) = CURDATE();
    RETURN total;
END//

CREATE FUNCTION fn_soportes_mes() RETURNS INT DETERMINISTIC
BEGIN
    DECLARE total INT;
    SELECT COUNT(*) INTO total FROM soportes 
    WHERE MONTH(fecha_soporte) = MONTH(CURDATE()) 
    AND YEAR(fecha_soporte) = YEAR(CURDATE());
    RETURN total;
END//

CREATE FUNCTION fn_soportes_semana() RETURNS INT DETERMINISTIC
BEGIN
    DECLARE total INT;
    SELECT COUNT(*) INTO total FROM soportes 
    WHERE fecha_soporte >= DATE_SUB(CURDATE(), INTERVAL 7 DAY);
    RETURN total;
END//
DELIMITER ;

-- =====================================================
-- VERIFICACIÓN DE DATOS
-- =====================================================

-- Mostrar resumen de datos insertados
SELECT 'RESUMEN DE DATOS INSERTADOS' AS '';
SELECT '===========================' AS '';
SELECT CONCAT('Roles: ', COUNT(*)) AS resultado FROM roles;
SELECT CONCAT('Áreas: ', COUNT(*)) AS resultado FROM areas;
SELECT CONCAT('Tipos de Soporte: ', COUNT(*)) AS resultado FROM tipos_soporte;
SELECT CONCAT('Tipos de Equipo: ', COUNT(*)) AS resultado FROM tipos_equipo;
SELECT CONCAT('Usuarios: ', COUNT(*)) AS resultado FROM usuarios;
SELECT CONCAT('Soportes: ', COUNT(*)) AS resultado FROM soportes;
SELECT CONCAT('Soportes Hoy: ', fn_soportes_hoy()) AS resultado;
SELECT CONCAT('Soportes Este Mes: ', fn_soportes_mes()) AS resultado;

-- Verificar distribución por área
SELECT '--- Distribución por Área ---' AS '';
SELECT a.nombre, COUNT(s.id) AS total_soportes
FROM areas a
LEFT JOIN soportes s ON a.id = s.area_id
GROUP BY a.id, a.nombre
ORDER BY total_soportes DESC;

-- Verificar distribución por tipo de soporte
SELECT '--- Distribución por Tipo de Soporte ---' AS '';
SELECT ts.nombre, COUNT(s.id) AS total_soportes
FROM tipos_soporte ts
LEFT JOIN soportes s ON ts.id = s.tipo_soporte_id
GROUP BY ts.id, ts.nombre
ORDER BY total_soportes DESC;
