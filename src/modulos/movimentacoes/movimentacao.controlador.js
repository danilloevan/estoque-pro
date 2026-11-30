class MovimentacaoControlador {
    constructor(movimentacaoServico) {
        this.movimentacaoServico = movimentacaoServico;
        this.listarTodos = this.listarTodos.bind(this);
        this.buscarPorId = this.buscarPorId.bind(this);
        this.registrarMovimentacao = this.registrarMovimentacao.bind(this);
    }

    async listarTodos(req, res, next) {
        try {
            const filtros = {
                produtoId: req.query.produtoId,
                tipo: req.query.tipo,
                busca: req.query.busca,
                dataInicio: req.query.dataInicio,
                dataFim: req.query.dataFim,
                limite: req.query.limite
            };
            const movimentacoes = await this.movimentacaoServico.listarTodos(filtros);
            return res.json({
                sucesso: true,
                total: movimentacoes.length,
                dados: movimentacoes
            });
        } catch (erro) {
            return next(erro);
        }
    }

    async buscarPorId(req, res, next) {
        try {
            const movimentacao = await this.movimentacaoServico.buscarPorId(Number(req.params.id));
            return res.json({
                sucesso: true,
                dados: movimentacao
            });
        } catch (erro) {
            return next(erro);
        }
    }

    async registrarMovimentacao(req, res, next) {
        try {
            const resultado = await this.movimentacaoServico.registrarMovimentacao(req.body);
            const alertaGerado = resultado.produto.precisaReposicao;

            return res.status(201).json({
                sucesso: true,
                mensagem: alertaGerado
                    ? `Movimentacao registrada! Atencao: "${resultado.produto.nome}" entrou em alerta de reposicao (Saldo: ${resultado.produto.estoqueAtual} / Min: ${resultado.produto.estoqueMinimo}).`
                    : `Movimentacao registrada com sucesso. Novo saldo de "${resultado.produto.nome}": ${resultado.produto.estoqueAtual} ${resultado.produto.unidade}.`,
                alertaReposicao: alertaGerado,
                dados: resultado
            });
        } catch (erro) {
            return next(erro);
        }
    }
}

module.exports = MovimentacaoControlador;
