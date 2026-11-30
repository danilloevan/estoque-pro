class ProdutoControlador {
    constructor(produtoServico) {
        this.produtoServico = produtoServico;
        this.listarTodos = this.listarTodos.bind(this);
        this.buscarPorId = this.buscarPorId.bind(this);
        this.cadastrar = this.cadastrar.bind(this);
        this.atualizar = this.atualizar.bind(this);
        this.excluir = this.excluir.bind(this);
        this.importarPlanilha = this.importarPlanilha.bind(this);
        this.baixarPlanilhaModelo = this.baixarPlanilhaModelo.bind(this);
    }

    async listarTodos(req, res, next) {
        try {
            const filtros = {
                busca: req.query.busca,
                categoriaId: req.query.categoriaId,
                situacao: req.query.situacao,
                ativo: req.query.ativo,
                precoMinimo: req.query.precoMinimo,
                precoMaximo: req.query.precoMaximo,
                ordenarPor: req.query.ordenarPor
            };
            const produtos = await this.produtoServico.listarTodos(filtros);
            return res.json({
                sucesso: true,
                total: produtos.length,
                dados: produtos
            });
        } catch (erro) {
            return next(erro);
        }
    }

    async buscarPorId(req, res, next) {
        try {
            const produto = await this.produtoServico.buscarPorId(Number(req.params.id));
            return res.json({
                sucesso: true,
                dados: produto
            });
        } catch (erro) {
            return next(erro);
        }
    }

    async cadastrar(req, res, next) {
        try {
            const produto = await this.produtoServico.cadastrar(req.body);
            return res.status(201).json({
                sucesso: true,
                mensagem: `Produto "${produto.nome}" cadastrado com sucesso.`,
                dados: produto
            });
        } catch (erro) {
            return next(erro);
        }
    }

    async atualizar(req, res, next) {
        try {
            const produto = await this.produtoServico.atualizar(Number(req.params.id), req.body);
            return res.json({
                sucesso: true,
                mensagem: `Produto "${produto.nome}" atualizado com sucesso.`,
                dados: produto
            });
        } catch (erro) {
            return next(erro);
        }
    }

    async excluir(req, res, next) {
        try {
            const removido = await this.produtoServico.excluir(Number(req.params.id));
            return res.json({
                sucesso: true,
                mensagem: `Produto "${removido.nome}" removido com sucesso.`,
                dados: removido
            });
        } catch (erro) {
            return next(erro);
        }
    }

    async importarPlanilha(req, res, next) {
        try {
            const bufferArquivo = req.file ? req.file.buffer : null;
            const modoEstoque = req.body.modoEstoque || 'SUBSTITUIR';
            const relatorio = await this.produtoServico.importarPlanilha(bufferArquivo, { modoEstoque });

            return res.status(200).json({
                sucesso: true,
                mensagem: `Importacao concluida: ${relatorio.criados} criado(s), ${relatorio.atualizados} atualizado(s) e ${relatorio.comErro} erro(s).`,
                dados: relatorio
            });
        } catch (erro) {
            return next(erro);
        }
    }

    async baixarPlanilhaModelo(req, res, next) {
        try {
            const formato = req.query.formato || 'csv';
            const arquivo = this.produtoServico.gerarPlanilhaModeloBuffer(formato);
            res.setHeader('Content-Type', arquivo.tipoConteudo);
            res.setHeader('Content-Disposition', `attachment; filename="${arquivo.nomeArquivo}"`);
            return res.send(arquivo.buffer);
        } catch (erro) {
            return next(erro);
        }
    }
}

module.exports = ProdutoControlador;
