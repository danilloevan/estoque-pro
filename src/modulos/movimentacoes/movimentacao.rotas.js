const express = require('express');
const MovimentacaoRepositorio = require('./movimentacao.repositorio');
const ProdutoRepositorio = require('../produtos/produto.repositorio');
const MovimentacaoServico = require('./movimentacao.servico');
const MovimentacaoControlador = require('./movimentacao.controlador');

const roteador = express.Router();

const movimentacaoRepositorio = new MovimentacaoRepositorio();
const produtoRepositorio = new ProdutoRepositorio();
const movimentacaoServico = new MovimentacaoServico(movimentacaoRepositorio, produtoRepositorio);
const movimentacaoControlador = new MovimentacaoControlador(movimentacaoServico);

roteador.get('/', movimentacaoControlador.listarTodos);
roteador.get('/:id', movimentacaoControlador.buscarPorId);
roteador.post('/', movimentacaoControlador.registrarMovimentacao);

module.exports = roteador;
