const Categoria = require('./categoria.dominio');
const ErroAplicacao = require('../../compartilhado/erros/ErroAplicacao');

class CategoriaServico {
    constructor(categoriaRepositorio) {
        this.categoriaRepositorio = categoriaRepositorio;
    }

    async listarTodas() {
        return await this.categoriaRepositorio.listarTodas();
    }

    async buscarPorId(id) {
        const categoria = await this.categoriaRepositorio.buscarPorId(id);
        if (!categoria) {
            throw new ErroAplicacao('Categoria nao encontrada.', 404);
        }
        return categoria;
    }

    async cadastrar(dados) {
        const novaCategoria = new Categoria(dados);
        novaCategoria.validar();

        const existente = await this.categoriaRepositorio.buscarPorNome(novaCategoria.nome);
        if (existente) {
            throw new ErroAplicacao(`Ja existe uma categoria com o nome "${novaCategoria.nome}".`, 409);
        }

        return await this.categoriaRepositorio.criar(novaCategoria);
    }
}

module.exports = CategoriaServico;
