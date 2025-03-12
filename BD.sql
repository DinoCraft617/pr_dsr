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


-- Volcando estructura de base de datos para pr_dsr
CREATE DATABASE IF NOT EXISTS `pr_dsr` /*!40100 DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci */;
USE `pr_dsr`;

-- Volcando estructura para tabla pr_dsr.libro
CREATE TABLE IF NOT EXISTS `libro` (
  `id_libro` int(11) NOT NULL AUTO_INCREMENT,
  `nombre` varchar(50) NOT NULL,
  `autor` varchar(70) NOT NULL,
  `genero` varchar(50) NOT NULL,
  `descripcion` varchar(200) NOT NULL,
  `estado` enum('Disponible','No_Disponible') NOT NULL,
  `imagen` varchar(200) NOT NULL,
  PRIMARY KEY (`id_libro`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- Volcando datos para la tabla pr_dsr.libro: ~0 rows (aproximadamente)

-- Volcando estructura para tabla pr_dsr.usuarios
CREATE TABLE IF NOT EXISTS `usuarios` (
  `id_user` int(11) NOT NULL AUTO_INCREMENT,
  `nombre` varchar(50) NOT NULL,
  `contraseña` varchar(255) NOT NULL,
  `correo` varchar(60) NOT NULL,
  `rol` enum('User','Adm') NOT NULL,
  `mfa_enabled` tinyint(1) DEFAULT 0,
  PRIMARY KEY (`id_user`)
) ENGINE=InnoDB AUTO_INCREMENT=9 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- Volcando datos para la tabla pr_dsr.usuarios: ~8 rows (aproximadamente)
INSERT INTO `usuarios` (`id_user`, `nombre`, `contraseña`, `correo`, `rol`, `mfa_enabled`) VALUES
	(1, 'Br', 'P4co', 'br@gmail.com', 'User', 0),
	(2, 'Br_V', 'Bry', 'bvp@gmail.com', 'User', 0),
	(3, 'paco', 'eli', 'pac@gmail.com', 'User', 0),
	(4, 'Est', '4mr', 'est@gmail.com', 'User', 0),
	(5, 'eli', '$2b$10$DMAWjTU71aYuJFjmsulRQe/3COR9vHI.tdfkr7vLl6xE85t8M.S9O', 'eli@gmail.com', 'User', 0),
	(6, 'ux', '$2b$10$GFO2/DNTPNyFizM1CgPGluRYzAkQL2fkG.NO0XY5YO7kG4ZyIVVFW', 'ux@gmail.com', 'User', 0),
	(7, 'BrVal', '$2b$10$LOaxdjlYgKJND/qGKVrmROtlOH5MXrVtj6nbF42xsH6QiJflC70wS', 'dinocraft617@gmail.com', 'User', 0),
	(8, 'Val', '$2b$10$PTNrgUMSH.sYtM25Mbq8CupK6laTOR/Fp42.gYiucw3FM1zLKBnLe', 'bryanval617@gmail.com', 'User', 1);

/*!40103 SET TIME_ZONE=IFNULL(@OLD_TIME_ZONE, 'system') */;
/*!40101 SET SQL_MODE=IFNULL(@OLD_SQL_MODE, '') */;
/*!40014 SET FOREIGN_KEY_CHECKS=IFNULL(@OLD_FOREIGN_KEY_CHECKS, 1) */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40111 SET SQL_NOTES=IFNULL(@OLD_SQL_NOTES, 1) */;
