const { pool } = require('../../configuracao/banco');
const Movimentacao = require('./movimentacao.dominio');
const ErroAplicacao = require('../../compartilhado/erros/ErroAplicacao');

class MovimentacaoServico {
    constructor(movimentacaoRepositorio, produtoRepositorio) {
        this.movimentacaoRepositorio = movimentacaoRepositorio;
        this.produtoRepositorio = produtoRepositorio;
    }

    async listarTodos(filtros = {}) {
        return await this.movimentacaoRepositorio.listarTodas(filtros);
    }

    async buscarPorId(id) {
        const movimentacao = await this.movimentacaoRepositorio.buscarPorId(id);
        if (!movimentacao) {
            throw new ErroAplicacao('Movimentacao nao encontrada.', 404);
        }
        return movimentacao;
    }

    async registrarMovimentacao(dados) {
        const movimentacao = new Movimentacao(dados);
        movimentacao.validarEntradaDados();

        const cliente = await pool.connect();
        try {
            await cliente.query('BEGIN');

            const produto = await this.produtoRepositorio.buscarPorId(movimentacao.produtoId, cliente);
            if (!produto) {
                throw new ErroAplicacao('O produto selecionado nao foi encontrado.', 404);
            }

            const estoqueAnterior = produto.estoqueAtual;
            const estoqueNovo = movimentacao.calcularNovoSaldo(estoqueAnterior);
            const quantidadeRegistrada =
                movimentacao.tipo === 'AJUSTE'
                    ? Number(Math.abs(estoqueNovo - estoqueAnterior).toFixed(2))
                    : movimentacao.quantidade;

            await this.produtoRepositorio.atualizarSaldoEstoque(produto.id, estoqueNovo, cliente);

            const movimentacaoCriada = await this.movimentacaoRepositorio.criar(
                {
                    produtoId: produto.id,
                    tipo: movimentacao.tipo,
                    quantidade: quantidadeRegistrada,
                    estoqueAnterior,
                    estoqueNovo,
                    motivo: movimentacao.motivo,
                    observacao: movimentacao.observacao
                },
                cliente
            );

            const produtoAtualizado = await this.produtoRepositorio.buscarPorId(produto.id, cliente);

            await cliente.query('COMMIT');
            return {
                movimentacao: movimentacaoCriada,
                produto: produtoAtualizado
            };
        } catch (erro) {
            await cliente.query('ROLLBACK');
            throw erro;
        } finally {
            cliente.release();
        }
    }
}

module.exports = MovimentacaoServico;
