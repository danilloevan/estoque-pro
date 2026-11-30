class MovimentacaoApi {
    constructor(clienteApi = window.api) {
        this.cliente = clienteApi;
        this.caminhoBase = '/movimentacoes';
    }

    async listarTodos(filtros = {}) {
        return await this.cliente.buscar(this.caminhoBase, filtros);
    }

    async buscarPorId(id) {
        return await this.cliente.buscar(`${this.caminhoBase}/${id}`);
    }

    async registrar(dados) {
        return await this.cliente.enviar(this.caminhoBase, dados);
    }
}

window.movimentacaoApi = new MovimentacaoApi();
