const express = require('express');
const router = express.Router();
const bcrypt = require('bcrypt');
const { pool } = require('../db/mysql');

async function checkSenhaOperacao(senha) {
  if (!senha) return false;
  const [rows] = await pool.query(
    'SELECT `value` AS hash FROM config WHERE `key` = "operacao_password_hash"'
  );
  if (!rows.length) return false;
  return bcrypt.compare(String(senha), rows[0].hash);
}

// Cliente – consulta saldo
router.post('/balance', async (req, res) => {
  try {
    const { codigo } = req.body;
    if (!codigo) return res.status(400).json({ error: 'Informe o código' });
    const [rows] = await pool.query('SELECT saldo FROM comanda WHERE codigo = ?', [codigo]);
    if (!rows.length) return res.status(404).json({ error: 'Comanda não encontrada' });
    return res.json({ saldo: Number(rows[0].saldo) });
  } catch (e) {
    console.error(e);
    return res.status(500).json({ error: 'Erro ao consultar saldo' });
  }
});

// Banco – depósito (exige senha de operação)
router.post('/deposit', async (req, res) => {
  const { codigo, valor, senha } = req.body || {};
  if (!codigo || !valor || Number(valor) <= 0) {
    return res.status(400).json({ error: 'Informe código e valor > 0' });
  }
  if (!(await checkSenhaOperacao(senha))) {
    return res.status(401).json({ error: 'Senha de operação inválida' });
  }

  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    const [rows] = await conn.query(
      'SELECT saldo FROM comanda WHERE codigo = ? FOR UPDATE',
      [codigo]
    );
    if (!rows.length) return res.status(404).json({ error: 'Comanda não encontrada' });

    const novo = Number(rows[0].saldo) + Number(valor);
    await conn.query('UPDATE comanda SET saldo = ? WHERE codigo = ?', [novo, codigo]);
    await conn.commit();
    return res.json({ message: 'Depósito efetuado', saldo: novo });
  } catch (e) {
    await conn.rollback();
    console.error(e);
    return res.status(500).json({ error: 'Erro ao depositar' });
  } finally {
    conn.release();
  }
});

// Caixa/Vendedor – retirada (exige senha de operação)
router.post('/withdraw', async (req, res) => {
  const { codigo, valor, senha } = req.body;
  if (!await checkSenhaOperacao(senha)) {
    return res.status(401).json({ error: 'Senha de operação inválida' });
  }
  if (!codigo || isNaN(valor) || valor <= 0) {
    return res.status(400).json({ error: 'Dados inválidos' });
  }
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    const [sel] = await conn.query('SELECT saldo FROM comanda WHERE codigo = ? FOR UPDATE', [codigo]);
    if (!sel.length) {
      await conn.rollback();
      return res.status(404).json({ error: 'Comanda não encontrada' });
    }
    const saldoAtual = Number(sel[0].saldo);
    if (saldoAtual < Number(valor)) {
      await conn.rollback();
      return res.status(400).json({ error: 'Saldo insuficiente' });
    }
    const novoSaldo = saldoAtual - Number(valor);
    await conn.query('UPDATE comanda SET saldo = ? WHERE codigo = ?', [novoSaldo, codigo]);
    await conn.commit();
    return res.json({ message: 'Compra registrada', saldo: novoSaldo });
  } catch (e) {
    await conn.rollback();
    console.error(e);
    return res.status(500).json({ error: 'Erro ao debitar' });
  } finally {
    conn.release();
  }
});
router.get('/list', async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT codigo, saldo FROM comanda ORDER BY codigo');
    res.json(rows.map(r => ({ codigo: r.codigo, saldo: Number(r.saldo) })));
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: 'Erro ao listar comandas' });
  }
});
module.exports = router;