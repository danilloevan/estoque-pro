class CategoriaControlador {
    constructor(categoriaServico) {
        this.categoriaServico = categoriaServico;
        this.listarTodos = this.listarTodos.bind(this);
        this.buscarPorId = this.buscarPorId.bind(this);
        this.cadastrar = this.cadastrar.bind(this);
    }

    async listarTodos(req, res, next) {
        try {
            const categorias = await this.categoriaServico.listarTodas();
            return res.json({
                sucesso: true,
                dados: categorias
            });
        } catch (erro) {
            return next(erro);
        }
    }

    async buscarPorId(req, res, next) {
        try {
            const categoria = await this.categoriaServico.buscarPorId(Number(req.params.id));
            return res.json({
                sucesso: true,
                dados: categoria
            });
        } catch (erro) {
            return next(erro);
        }
    }

    async cadastrar(req, res, next) {
        try {
            const categoria = await this.categoriaServico.cadastrar(req.body);
            return res.status(201).json({
                sucesso: true,
                mensagem: 'Categoria cadastrada com sucesso.',
                dados: categoria
            });
        } catch (erro) {
            return next(erro);
        }
    }
}

module.exports = CategoriaControlador;
