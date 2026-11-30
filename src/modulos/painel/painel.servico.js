class PainelServico {
    constructor(painelRepositorio) {
        this.painelRepositorio = painelRepositorio;
    }

    async obterResumoPainel() {
        const [metricas, alertasReposicao, resumoCategorias, movimentacoesRecentes] = await Promise.all([
            this.painelRepositorio.obterMetricasGerais(),
            this.painelRepositorio.listarAlertasReposicao(),
            this.painelRepositorio.listarDistribuicaoPorCategoria(),
            this.painelRepositorio.listarMovimentacoesRecentes(10)
        ]);

        return {
            metricas,
            alertasReposicao,
            resumoCategorias,
            movimentacoesRecentes
        };
    }

    async listarAlertasReposicao() {
        return await this.painelRepositorio.listarAlertasReposicao();
    }
}

module.exports = PainelServico;
