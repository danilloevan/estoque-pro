class PainelControlador {
    constructor(painelServico) {
        this.painelServico = painelServico;
        this.obterResumo = this.obterResumo.bind(this);
        this.listarAlertas = this.listarAlertas.bind(this);
    }

    async obterResumo(req, res, next) {
        try {
            const dados = await this.painelServico.obterResumoPainel();
            return res.json({
                sucesso: true,
                dados
            });
        } catch (erro) {
            return next(erro);
        }
    }

    async listarAlertas(req, res, next) {
        try {
            const alertas = await this.painelServico.listarAlertasReposicao();
            return res.json({
                sucesso: true,
                total: alertas.length,
                dados: alertas
            });
        } catch (erro) {
            return next(erro);
        }
    }
}

module.exports = PainelControlador;
