class ErroAplicacao extends Error {
    constructor(mensagem, codigoStatus = 400, detalhes = null) {
        super(mensagem);
        this.name = 'ErroAplicacao';
        this.codigoStatus = codigoStatus;
        this.detalhes = detalhes;
    }
}

module.exports = ErroAplicacao;
