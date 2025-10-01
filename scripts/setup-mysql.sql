-- scripts/setup-mysql.sql
-- Altere a senha abaixo se quiser
SET @db_name = 'salotti';
SET @user = 'salotti';
SET @host = '127.0.0.1';
SET @pass = 'senha123';

-- Cria banco (se não existir)
SET @s = CONCAT('CREATE DATABASE IF NOT EXISTS ', @db_name, ' CHARACTER SET utf8mb4');
PREPARE stmt FROM @s; EXECUTE stmt; DEALLOCATE PREPARE stmt;

-- Cria usuário e dá permissão (ignora erro se já existir)
SET @s = CONCAT("CREATE USER IF NOT EXISTS '", @user, "'@'", @host, "' IDENTIFIED BY '", @pass, "'"); 
PREPARE stmt FROM @s; EXECUTE stmt; DEALLOCATE PREPARE stmt;

SET @s = CONCAT('GRANT ALL PRIVILEGES ON ', @db_name, '.* TO ''', @user, '''@''', @host, '''');
PREPARE stmt FROM @s; EXECUTE stmt; DEALLOCATE PREPARE stmt;
FLUSH PRIVILEGES;