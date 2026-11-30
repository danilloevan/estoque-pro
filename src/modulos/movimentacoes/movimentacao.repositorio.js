const { pool } = require('../../configuracao/banco');
const Movimentacao = require('./movimentacao.dominio');

class MovimentacaoRepositorio {
    async listarTodas(filtros = {}) {
        const condicoes = [];
        const valores = [];
        let indice = 1;

        if (filtros.produtoId && Number(filtros.produtoId) > 0) {
            condicoes.push(`m.produto_id = $${indice}`);
            valores.push(Number(filtros.produtoId));
            indice++;
        }

        if (filtros.tipo && filtros.tipo !== 'TODOS') {
            condicoes.push(`m.tipo = $${indice}`);
            valores.push(String(filtros.tipo).toUpperCase());
            indice++;
        }

        if (filtros.busca && String(filtros.busca).trim() !== '') {
            condicoes.push(
                `(p.nome ILIKE $${indice} OR p.codigo_sku ILIKE $${indice} OR m.motivo ILIKE $${indice} OR COALESCE(m.observacao, '') ILIKE $${indice})`
            );
            valores.push(`%${String(filtros.busca).trim()}%`);
            indice++;
        }

        if (filtros.dataInicio) {
            condicoes.push(`m.criado_em >= $${indice}::date`);
            valores.push(filtros.dataInicio);
            indice++;
        }

        if (filtros.dataFim) {
            condicoes.push(`m.criado_em < ($${indice}::date + INTERVAL '1 day')`);
            valores.push(filtros.dataFim);
            indice++;
        }

        const clausulaWhere = condicoes.length > 0 ? `WHERE ${condicoes.join(' AND ')}` : '';
        const limite = filtros.limite ? Math.min(Number(filtros.limite) || 200, 1000) : 250;

        const sql = `
            SELECT
                m.*,
                p.nome AS produto_nome,
                p.codigo_sku AS produto_sku,
                p.unidade AS produto_unidade,
                c.nome AS categoria_nome
            FROM movimentacoes_estoque m
            INNER JOIN produtos p ON p.id = m.produto_id
            LEFT JOIN categorias c ON c.id = p.categoria_id
            ${clausulaWhere}
            ORDER BY m.criado_em DESC, m.id DESC
            LIMIT ${limite}
        `;

        const resultado = await pool.query(sql, valores);
        return resultado.rows.map(Movimentacao.deLinhaBanco);
    }

    async buscarPorId(id, clienteTransacao = null) {
        const executor = clienteTransacao || pool;
        const sql = `
            SELECT
                m.*,
                p.nome AS produto_nome,
                p.codigo_sku AS produto_sku,
                p.unidade AS produto_unidade,
                c.nome AS categoria_nome
            FROM movimentacoes_estoque m
            INNER JOIN produtos p ON p.id = m.produto_id
            LEFT JOIN categorias c ON c.id = p.categoria_id
            WHERE m.id = $1
        `;
        const resultado = await executor.query(sql, [id]);
        return Movimentacao.deLinhaBanco(resultado.rows[0]);
    }

    async criar(dadosMovimentacao, clienteTransacao = null) {
        const executor = clienteTransacao || pool;
        const sql = `
            INSERT INTO movimentacoes_estoque (
                produto_id,
                tipo,
                quantidade,
                estoque_anterior,
                estoque_novo,
                motivo,
                observacao
            )
            VALUES ($1, $2, $3, $4, $5, $6, $7)
            RETURNING id
        `;
        const valores = [
            dadosMovimentacao.produtoId,
            dadosMovimentacao.tipo,
            dadosMovimentacao.quantidade,
            dadosMovimentacao.estoqueAnterior,
            dadosMovimentacao.estoqueNovo,
            dadosMovimentacao.motivo,
            dadosMovimentacao.observacao || ''
        ];
        const resultado = await executor.query(sql, valores);
        return await this.buscarPorId(resultado.rows[0].id, executor);
    }
}

module.exports = MovimentacaoRepositorio;
