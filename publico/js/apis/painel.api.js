class PainelApi {
    constructor(clienteApi = window.api) {
        this.cliente = clienteApi;
        this.caminhoBase = '/painel';
    }

    async obterResumo() {
        return await this.cliente.buscar(`${this.caminhoBase}/resumo`);
    }

    async listarAlertas() {
        return await this.cliente.buscar(`${this.caminhoBase}/alertas`);
    }
}

window.painelApi = new PainelApi();
