class CategoriaApi {
    constructor(clienteApi = window.api) {
        this.cliente = clienteApi;
        this.caminhoBase = '/categorias';
    }

    async listarTodos() {
        return await this.cliente.buscar(this.caminhoBase);
    }

    async buscarPorId(id) {
        return await this.cliente.buscar(`${this.caminhoBase}/${id}`);
    }

    async cadastrar(dados) {
        return await this.cliente.enviar(this.caminhoBase, dados);
    }
}

window.categoriaApi = new CategoriaApi();
