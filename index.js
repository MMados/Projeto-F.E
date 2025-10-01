require('dotenv').config();
const express = require('express');
const path = require('path');
const bodyParser = require('body-parser');
const cors = require('cors');

const { init } = require('./db/mysql');
const cmdRoutes = require('./routes/comanda');

const app = express();
app.use(cors());
app.use(bodyParser.json());

app.use('/api/comanda', cmdRoutes);

app.use(express.static(path.join(__dirname, 'public'), {
  index: 'pagina-inicia.html',
  extensions: ['html','css','js']
}));

const PORT = process.env.PORT || 3000;

async function start() {
  try {
    console.log(`[DB] Tentando conectar em ${process.env.DB_HOST || '127.0.0.1'}:${process.env.DB_PORT || 3306} como ${process.env.DB_USER || 'root'} no DB ${process.env.DB_NAME || 'salotti'}`);
    await init();
    console.log('✅ MySQL conectado e tabelas OK');
    app.listen(PORT, () => console.log(`🚀 Server rodando em http://localhost:${PORT}`));
  } catch (e) {
    console.error('❌ Erro ao inicializar MySQL:', e);
    console.error('ℹ️ Verifique se o MySQL está rodando e as variáveis do .env (DB_HOST, DB_PORT, DB_USER, DB_PASS, DB_NAME).');
    process.exit(1);
  }
}

start();