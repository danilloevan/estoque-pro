const express = require('express');
const uploadArquivo = require('../../compartilhado/middlewares/uploadArquivo');
const ProdutoRepositorio = require('./produto.repositorio');
const CategoriaRepositorio = require('../categorias/categoria.repositorio');
const MovimentacaoRepositorio = require('../movimentacoes/movimentacao.repositorio');
const ProdutoServico = require('./produto.servico');
const ProdutoControlador = require('./produto.controlador');

const roteador = express.Router();

const produtoRepositorio = new ProdutoRepositorio();
const categoriaRepositorio = new CategoriaRepositorio();
const movimentacaoRepositorio = new MovimentacaoRepositorio();
const produtoServico = new ProdutoServico(produtoRepositorio, categoriaRepositorio, movimentacaoRepositorio);
const produtoControlador = new ProdutoControlador(produtoServico);

roteador.get('/modelo-planilha', produtoControlador.baixarPlanilhaModelo);
roteador.post('/importar', uploadArquivo.single('arquivo'), produtoControlador.importarPlanilha);

roteador.get('/', produtoControlador.listarTodos);
roteador.get('/:id', produtoControlador.buscarPorId);
roteador.post('/', produtoControlador.cadastrar);
roteador.put('/:id', produtoControlador.atualizar);
roteador.delete('/:id', produtoControlador.excluir);

module.exports = roteador;
