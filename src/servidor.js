require('dotenv').config();
const app = require('./app');
const { garantirEstruturaBanco, verificarConexaoBanco } = require('./configuracao/banco');

const PORTA = Number(process.env.PORTA) || 3000;

async function iniciarServidor() {
    try {
        await verificarConexaoBanco();
        await garantirEstruturaBanco();
        console.log('[Banco de Dados] Conexao com PostgreSQL estabelecida e esquema sincronizado.');
    } catch (erroBanco) {
        console.warn('[Aviso Banco de Dados] Nao foi possivel conectar ao PostgreSQL na inicializacao:', erroBanco.message);
        console.warn('[Dica] Execute "docker compose up -d" para subir o container PostgreSQL.');
    }

    app.listen(PORTA, () => {
        console.log(`=============================================================`);
        console.log(`  Sistema de Controle de Estoque - UFC`);
        console.log(`  Servidor rodando em: http://localhost:${PORTA}`);
        console.log(`=============================================================`);
    });
}

iniciarServidor();
