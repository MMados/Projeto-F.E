// db/mysql.js - conexão MySQL usando mysql2/promise com suporte .env
require('dotenv').config();
const mysql = require('mysql2/promise');
const bcrypt = require('bcrypt');

const pool = mysql.createPool({
  host: process.env.DB_HOST || '127.0.0.1',   // força IPv4
  port: Number(process.env.DB_PORT || 3306),  // porta explícita
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASS || '',
  database: process.env.DB_NAME || 'salotti',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});

async function init() {
  const conn = await pool.getConnection();
  try {
    await conn.query(`CREATE TABLE IF NOT EXISTS comanda (
      id INT AUTO_INCREMENT PRIMARY KEY,
      codigo VARCHAR(64) UNIQUE,
      saldo DECIMAL(12,2) DEFAULT 0
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`);

    await conn.query(`CREATE TABLE IF NOT EXISTS config (
      \`key\` VARCHAR(64) PRIMARY KEY,
      \`value\` TEXT
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`);

    const [rows] = await conn.query(
      'SELECT `value` FROM config WHERE `key` = "operacao_password_hash"'
    );
    if (!rows.length) {
      const hash = bcrypt.hashSync('1234', 10);
      await conn.query(
        'INSERT INTO config(`key`, `value`) VALUES("operacao_password_hash", ?)',
        [hash]
      );
      await conn.query(
        'INSERT IGNORE INTO comanda(codigo, saldo) VALUES(?, ?)',
        ['ABC123', 0]
      );
    }
  } finally {
    conn.release();
  }
}

module.exports = { pool, init };