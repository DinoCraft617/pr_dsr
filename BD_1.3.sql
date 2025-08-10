-- --------------------------------------------------------
-- Host:                         127.0.0.1
-- Versión del servidor:         10.4.32-MariaDB - mariadb.org binary distribution
-- SO del servidor:              Win64
-- HeidiSQL Versión:             12.8.0.6908
-- --------------------------------------------------------

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET NAMES utf8 */;
/*!50503 SET NAMES utf8mb4 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;


-- Volcando estructura de base de datos para pr_uni
CREATE DATABASE IF NOT EXISTS `pr_uni` /*!40100 DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci */;
USE `pr_uni`;

-- Volcando estructura para tabla pr_uni.carreras
CREATE TABLE IF NOT EXISTS `carreras` (
  `id_carrera` int(11) NOT NULL AUTO_INCREMENT,
  `nombre` varchar(150) NOT NULL,
  PRIMARY KEY (`id_carrera`)
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- Volcando datos para la tabla pr_uni.carreras: ~1 rows (aproximadamente)
INSERT INTO `carreras` (`id_carrera`, `nombre`) VALUES
	(3, 'TSU Desarrollo de Software Multiplataforma');

-- Volcando estructura para tabla pr_uni.cuatrimestres
CREATE TABLE IF NOT EXISTS `cuatrimestres` (
  `id_cuatri` int(11) NOT NULL AUTO_INCREMENT,
  `id_carrera` int(11) NOT NULL,
  `numero` tinyint(4) NOT NULL DEFAULT 0,
  PRIMARY KEY (`id_cuatri`),
  KEY `id_carrera` (`id_carrera`),
  CONSTRAINT `id_carrera` FOREIGN KEY (`id_carrera`) REFERENCES `carreras` (`id_carrera`) ON DELETE NO ACTION ON UPDATE NO ACTION
) ENGINE=InnoDB AUTO_INCREMENT=8 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- Volcando datos para la tabla pr_uni.cuatrimestres: ~1 rows (aproximadamente)
INSERT INTO `cuatrimestres` (`id_cuatri`, `id_carrera`, `numero`) VALUES
	(7, 3, 1);

-- Volcando estructura para tabla pr_uni.parciales
CREATE TABLE IF NOT EXISTS `parciales` (
  `id_par` int(11) NOT NULL AUTO_INCREMENT,
  `numero` tinyint(4) NOT NULL,
  PRIMARY KEY (`id_par`)
) ENGINE=InnoDB AUTO_INCREMENT=5 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- Volcando datos para la tabla pr_uni.parciales: ~3 rows (aproximadamente)
INSERT INTO `parciales` (`id_par`, `numero`) VALUES
	(1, 1),
	(2, 2),
	(3, 3);

-- Volcando estructura para tabla pr_uni.temas
CREATE TABLE IF NOT EXISTS `temas` (
  `id_tema` int(11) NOT NULL AUTO_INCREMENT,
  `id_cuatri` int(11) DEFAULT NULL,
  `id_par` int(11) NOT NULL,
  `nombre` varchar(100) NOT NULL,
  `descripcion` varchar(500) NOT NULL,
  `materia` varchar(100) NOT NULL,
  `url` varchar(512) NOT NULL,
  PRIMARY KEY (`id_tema`),
  KEY `id_par` (`id_par`),
  KEY `id_cuatri` (`id_cuatri`),
  CONSTRAINT `id_cuatri` FOREIGN KEY (`id_cuatri`) REFERENCES `cuatrimestres` (`id_cuatri`) ON DELETE NO ACTION ON UPDATE NO ACTION,
  CONSTRAINT `id_par` FOREIGN KEY (`id_par`) REFERENCES `parciales` (`id_par`) ON DELETE NO ACTION ON UPDATE NO ACTION
) ENGINE=InnoDB AUTO_INCREMENT=2 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- Volcando datos para la tabla pr_uni.temas: ~1 rows (aproximadamente)
INSERT INTO `temas` (`id_tema`, `id_cuatri`, `id_par`, `nombre`, `descripcion`, `materia`, `url`) VALUES
	(1, 7, 1, 'Algoritmos', 'Actividad algoritmos', 'Metodología de la Programación', 'https://524499105000-my.sharepoint.com/:w:/g/personal/220230_utags_edu_mx/EeMbAg5PRIpMsYrgXUpFrEQBf18dhdbpJ9VfN6O03BWk4w?e=awpVRd');

-- Volcando estructura para tabla pr_uni.usuarios
CREATE TABLE IF NOT EXISTS `usuarios` (
  `id_user` int(11) NOT NULL AUTO_INCREMENT,
  `nombre` varchar(80) NOT NULL,
  `contraseña` varchar(255) NOT NULL,
  `correo` varchar(80) NOT NULL,
  `rol` enum('User','Adm') NOT NULL DEFAULT 'User',
  `mfa_enabled` tinyint(1) DEFAULT 0,
  `estado` enum('activo','inactivo') DEFAULT 'activo',
  PRIMARY KEY (`id_user`)
) ENGINE=InnoDB AUTO_INCREMENT=15 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- Volcando datos para la tabla pr_uni.usuarios: ~3 rows (aproximadamente)
INSERT INTO `usuarios` (`id_user`, `nombre`, `contraseña`, `correo`, `rol`, `mfa_enabled`, `estado`) VALUES
	(11, 'Aby', '$2b$10$yrIbavjUL7Gu8iZOoML52umwQ4gsm1fv8JqMQrkHSks2I/SInpPKm', 'W7+y7qww6P43KdiaXrKzmK8dIde5OYse4N6clg56xKA=', 'User', 0, 'activo'),
	(13, 'estrella', '$2b$10$VE0eso0TZX67dysQGW19D.tSp6vF.9oyr4Gp2.xi3GeVNNQzOPOL2', 'CEFy+0ovTriDFwa8hrg71AF1pxS0fdEs4VdOPMJzaII=', 'User', 0, 'activo'),
	(14, 'Bryan', '$2b$10$EOOLWWt/XbbZF7blPkDiHuLMliXsI4jiKXXfUw25bsWgvK2rsFJam', 'IqnzYUo1kVvjR7jUdTNnODDCbvp9fD2rm8Q0YMVktzk=', 'Adm', 0, 'activo');

/*!40103 SET TIME_ZONE=IFNULL(@OLD_TIME_ZONE, 'system') */;
/*!40101 SET SQL_MODE=IFNULL(@OLD_SQL_MODE, '') */;
/*!40014 SET FOREIGN_KEY_CHECKS=IFNULL(@OLD_FOREIGN_KEY_CHECKS, 1) */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40111 SET SQL_NOTES=IFNULL(@OLD_SQL_NOTES, 1) */;
