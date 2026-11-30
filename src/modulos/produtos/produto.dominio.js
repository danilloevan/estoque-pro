const ErroAplicacao = require('../../compartilhado/erros/ErroAplicacao');

const UNIDADES_VALIDAS = ['UN', 'CX', 'KG', 'LT', 'PCT', 'MT', 'PAR'];

class Produto {
    constructor({
        id = null,
        codigoSku,
        nome,
        descricao = '',
        categoriaId = null,
        categoriaNome = null,
        unidade = 'UN',
        precoCusto = 0,
        precoVenda = 0,
        estoqueAtual = 0,
        estoqueMinimo = 5,
        ativo = true,
        criadoEm = null,
        atualizadoEm = null
    }) {
        this.id = id;
        this.codigoSku = codigoSku ? String(codigoSku).trim().toUpperCase() : '';
        this.nome = nome ? String(nome).trim() : '';
        this.descricao = descricao ? String(descricao).trim() : '';
        this.categoriaId = categoriaId ? Number(categoriaId) : null;
        this.categoriaNome = categoriaNome || 'Sem Categoria';
        this.unidade = unidade ? String(unidade).trim().toUpperCase() : 'UN';
        this.precoCusto = Number(precoCusto) || 0;
        this.precoVenda = Number(precoVenda) || 0;
        this.estoqueAtual = Number(estoqueAtual) || 0;
        this.estoqueMinimo = Number(estoqueMinimo) >= 0 ? Number(estoqueMinimo) : 5;
        this.ativo = ativo !== undefined && ativo !== null ? Boolean(ativo) : true;
        this.criadoEm = criadoEm;
        this.atualizadoEm = atualizadoEm;

        this.situacaoEstoque = this.calcularSituacaoEstoque();
        this.precisaReposicao = this.verificarNecessidadeReposicao();
        this.deficitReposicao = this.calcularDeficitReposicao();
        this.valorTotalCusto = Number((this.estoqueAtual * this.precoCusto).toFixed(2));
        this.valorTotalVenda = Number((this.estoqueAtual * this.precoVenda).toFixed(2));
    }

    calcularSituacaoEstoque() {
        if (this.estoqueAtual <= 0) {
            return 'ZERADO';
        }
        if (this.estoqueAtual <= this.estoqueMinimo) {
            return 'CRITICO';
        }
        return 'NORMAL';
    }

    verificarNecessidadeReposicao() {
        return this.estoqueAtual <= this.estoqueMinimo;
    }

    calcularDeficitReposicao() {
        if (this.estoqueAtual > this.estoqueMinimo) {
            return 0;
        }
        return Number((this.estoqueMinimo - this.estoqueAtual).toFixed(2));
    }

    validar() {
        const erros = [];

        if (!this.codigoSku || this.codigoSku.length < 2) {
            erros.push('O codigo SKU e obrigatorio (minimo 2 caracteres).');
        }
        if (!this.nome || this.nome.length < 2) {
            erros.push('O nome do produto e obrigatorio (minimo 2 caracteres).');
        }
        if (!UNIDADES_VALIDAS.includes(this.unidade)) {
            this.unidade = 'UN';
        }
        if (isNaN(this.precoCusto) || this.precoCusto < 0) {
            erros.push('O preco de custo nao pode ser negativo.');
        }
        if (isNaN(this.precoVenda) || this.precoVenda < 0) {
            erros.push('O preco de venda nao pode ser negativo.');
        }
        if (isNaN(this.estoqueAtual) || this.estoqueAtual < 0) {
            erros.push('O estoque atual nao pode ser negativo.');
        }
        if (isNaN(this.estoqueMinimo) || this.estoqueMinimo < 0) {
            erros.push('O estoque minimo nao pode ser negativo.');
        }

        if (erros.length > 0) {
            throw new ErroAplicacao(erros.join(' '), 400, erros);
        }
    }

    static deLinhaBanco(linha) {
        if (!linha) return null;
        return new Produto({
            id: linha.id,
            codigoSku: linha.codigo_sku,
            nome: linha.nome,
            descricao: linha.descricao,
            categoriaId: linha.categoria_id,
            categoriaNome: linha.categoria_nome,
            unidade: linha.unidade,
            precoCusto: Number(linha.preco_custo),
            precoVenda: Number(linha.preco_venda),
            estoqueAtual: Number(linha.estoque_atual),
            estoqueMinimo: Number(linha.estoque_minimo),
            ativo: linha.ativo,
            criadoEm: linha.criado_em,
            atualizadoEm: linha.atualizado_em
        });
    }
}

module.exports = Produto;
