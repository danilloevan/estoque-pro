class ProdutoApi {
    constructor(clienteApi = window.api) {
        this.cliente = clienteApi;
        this.caminhoBase = '/produtos';
    }

    async listarTodos(filtros = {}) {
        return await this.cliente.buscar(this.caminhoBase, filtros);
    }

    async buscarPorId(id) {
        return await this.cliente.buscar(`${this.caminhoBase}/${id}`);
    }

    async cadastrar(dados) {
        return await this.cliente.enviar(this.caminhoBase, dados);
    }

    async atualizar(id, dados) {
        return await this.cliente.atualizar(`${this.caminhoBase}/${id}`, dados);
    }

    async excluir(id) {
        return await this.cliente.remover(`${this.caminhoBase}/${id}`);
    }

    async importarPlanilha(arquivo, modoEstoque = 'SOMAR') {
        const formData = new FormData();
        formData.append('arquivo', arquivo);
        formData.append('modoEstoque', modoEstoque);
        return await this.cliente.enviarArquivo(`${this.caminhoBase}/importar`, formData);
    }

    obterUrlModeloPlanilha(formato = 'xlsx') {
        const sufixo = this.cliente.montarParametrosConsulta({ formato });
        return `${this.cliente.urlBase}${this.caminhoBase}/modelo-planilha${sufixo}`;
    }
}

window.produtoApi = new ProdutoApi();
