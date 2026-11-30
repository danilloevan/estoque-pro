const express = require('express');
const PainelRepositorio = require('./painel.repositorio');
const PainelServico = require('./painel.servico');
const PainelControlador = require('./painel.controlador');

const roteador = express.Router();

const painelRepositorio = new PainelRepositorio();
const painelServico = new PainelServico(painelRepositorio);
const painelControlador = new PainelControlador(painelServico);

roteador.get('/resumo', painelControlador.obterResumo);
roteador.get('/alertas', painelControlador.listarAlertas);

module.exports = roteador;
