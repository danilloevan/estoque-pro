const { Pool } = require('pg');
const fs = require('fs');
const path = require('path');
require('dotenv').config();

const pool = new Pool({
    host: process.env.DB_HOST || 'localhost',
    port: Number(process.env.DB_PORT) || 5434,
    user: process.env.DB_USER || 'postgres',
    password: process.env.DB_PASSWORD || 'postgres',
    database: process.env.DB_NAME || 'controle_estoque_ufc',
    max: 15,
    idleTimeoutMillis: 30000,
    connectionTimeoutMillis: 5000
});

async function garantirEstruturaBanco() {
    const caminhoSql = path.join(__dirname, '..', '..', 'banco_dados', 'inicializacao.sql');
    if (!fs.existsSync(caminhoSql)) {
        return;
    }
    const scriptSql = fs.readFileSync(caminhoSql, 'utf8');
    await pool.query(scriptSql);
}

async function verificarConexaoBanco() {
    const resultado = await pool.query('SELECT NOW() AS horario_servidor');
    return resultado.rows[0];
}

module.exports = {
    pool,
    garantirEstruturaBanco,
    verificarConexaoBanco
};
