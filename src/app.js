const express = require('express');
const cors = require('cors');
const path = require('path');

const categoriaRotas = require('./modulos/categorias/categoria.rotas');
const produtoRotas = require('./modulos/produtos/produto.rotas');
const movimentacaoRotas = require('./modulos/movimentacoes/movimentacao.rotas');
const painelRotas = require('./modulos/painel/painel.rotas');
const tratadorErros = require('./compartilhado/middlewares/tratadorErros');
const { verificarConexaoBanco } = require('./configuracao/banco');

const app = express();

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

const pastaPublico = path.join(__dirname, '..', 'publico');
app.use(express.static(pastaPublico));

app.get('/api/saude', async (req, res) => {
    try {
        const infoBanco = await verificarConexaoBanco();
        return res.json({
            sucesso: true,
            status: 'ONLINE',
            bancoDados: 'CONECTADO',
            horarioServidor: infoBanco.horario_servidor
        });
    } catch (erro) {
        return res.status(503).json({
            sucesso: false,
            status: 'DEGRADADO',
            bancoDados: 'DESCONECTADO',
            mensagem: erro.message
        });
    }
});

app.use('/api/categorias', categoriaRotas);
app.use('/api/produtos', produtoRotas);
app.use('/api/movimentacoes', movimentacaoRotas);
app.use('/api/painel', painelRotas);

app.use(tratadorErros);

module.exports = app;
