const ErroAplicacao = require('../../compartilhado/erros/ErroAplicacao');

class Categoria {
    constructor({ id = null, nome, descricao = '', criadoEm = null, totalProdutos = 0 }) {
        this.id = id;
        this.nome = nome ? String(nome).trim() : '';
        this.descricao = descricao ? String(descricao).trim() : '';
        this.criadoEm = criadoEm;
        this.totalProdutos = Number(totalProdutos) || 0;
    }

    validar() {
        if (!this.nome || this.nome.length < 2) {
            throw new ErroAplicacao('O nome da categoria e obrigatorio e deve ter ao menos 2 caracteres.', 400);
        }
        if (this.nome.length > 100) {
            throw new ErroAplicacao('O nome da categoria nao pode ultrapassar 100 caracteres.', 400);
        }
    }

    static deLinhaBanco(linha) {
        if (!linha) return null;
        return new Categoria({
            id: linha.id,
            nome: linha.nome,
            descricao: linha.descricao,
            criadoEm: linha.criado_em,
            totalProdutos: linha.total_produtos
        });
    }
}

module.exports = Categoria;
