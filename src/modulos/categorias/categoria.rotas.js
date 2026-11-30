const express = require('express');
const CategoriaRepositorio = require('./categoria.repositorio');
const CategoriaServico = require('./categoria.servico');
const CategoriaControlador = require('./categoria.controlador');

const roteador = express.Router();

const categoriaRepositorio = new CategoriaRepositorio();
const categoriaServico = new CategoriaServico(categoriaRepositorio);
const categoriaControlador = new CategoriaControlador(categoriaServico);

roteador.get('/', categoriaControlador.listarTodos);
roteador.get('/:id', categoriaControlador.buscarPorId);
roteador.post('/', categoriaControlador.cadastrar);

module.exports = roteador;
