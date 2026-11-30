const ErroAplicacao = require('../../compartilhado/erros/ErroAplicacao');

const TIPOS_MOVIMENTACAO = ['ENTRADA', 'SAIDA', 'AJUSTE'];

class Movimentacao {
    constructor({
        id = null,
        produtoId,
        produtoNome = null,
        produtoSku = null,
        produtoUnidade = 'UN',
        categoriaNome = null,
        tipo,
        quantidade,
        estoqueAnterior = 0,
        estoqueNovo = 0,
        motivo = '',
        observacao = '',
        criadoEm = null
    }) {
        this.id = id;
        this.produtoId = Number(produtoId);
        this.produtoNome = produtoNome;
        this.produtoSku = produtoSku;
        this.produtoUnidade = produtoUnidade || 'UN';
        this.categoriaNome = categoriaNome || 'Sem Categoria';
        this.tipo = tipo ? String(tipo).trim().toUpperCase() : '';
        this.quantidade = Number(quantidade);
        this.estoqueAnterior = Number(estoqueAnterior) || 0;
        this.estoqueNovo = Number(estoqueNovo) || 0;
        this.motivo = motivo ? String(motivo).trim() : '';
        this.observacao = observacao ? String(observacao).trim() : '';
        this.criadoEm = criadoEm;
    }

    validarEntradaDados() {
        if (!this.produtoId || isNaN(this.produtoId) || this.produtoId <= 0) {
            throw new ErroAplicacao('Selecione um produto valido para registrar a movimentacao.', 400);
        }
        if (!TIPOS_MOVIMENTACAO.includes(this.tipo)) {
            throw new ErroAplicacao('O tipo de movimentacao deve ser ENTRADA, SAIDA ou AJUSTE.', 400);
        }
        if (isNaN(this.quantidade) || !Number.isInteger(this.quantidade)) {
            throw new ErroAplicacao('A quantidade da movimentacao deve ser um numero inteiro.', 400);
        }
        if ((this.tipo === 'ENTRADA' || this.tipo === 'SAIDA') && this.quantidade < 1) {
            throw new ErroAplicacao('Para entradas e saidas, a quantidade deve ser de pelo menos 1 unidade.', 400);
        }
        if (this.tipo === 'AJUSTE' && this.quantidade < 0) {
            throw new ErroAplicacao('No ajuste de inventario, o novo saldo de estoque nao pode ser negativo.', 400);
        }
        if (!this.motivo || this.motivo.length < 2) {
            throw new ErroAplicacao('Informe o motivo da movimentacao.', 400);
        }
    }

    calcularNovoSaldo(saldoAtual) {
        const atual = Number(saldoAtual) || 0;
        if (this.tipo === 'ENTRADA') {
            return Number((atual + this.quantidade).toFixed(2));
        }
        if (this.tipo === 'SAIDA') {
            const novo = Number((atual - this.quantidade).toFixed(2));
            if (novo < 0) {
                throw new ErroAplicacao(
                    `Saldo insuficiente em estoque. Disponivel: ${atual}, solicitado para saida: ${this.quantidade}.`,
                    400
                );
            }
            return novo;
        }
        if (this.tipo === 'AJUSTE') {
            return Number(this.quantidade.toFixed(2));
        }
        return atual;
    }

    static deLinhaBanco(linha) {
        if (!linha) return null;
        return new Movimentacao({
            id: linha.id,
            produtoId: linha.produto_id,
            produtoNome: linha.produto_nome,
            produtoSku: linha.produto_sku,
            produtoUnidade: linha.produto_unidade,
            categoriaNome: linha.categoria_nome,
            tipo: linha.tipo,
            quantidade: Number(linha.quantidade),
            estoqueAnterior: Number(linha.estoque_anterior),
            estoqueNovo: Number(linha.estoque_novo),
            motivo: linha.motivo,
            observacao: linha.observacao,
            criadoEm: linha.criado_em
        });
    }
}

module.exports = Movimentacao;
