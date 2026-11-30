const { pool } = require('../../configuracao/banco');
const Produto = require('../produtos/produto.dominio');
const Movimentacao = require('../movimentacoes/movimentacao.dominio');

class PainelRepositorio {
    async obterMetricasGerais() {
        const sql = `
            SELECT
                COUNT(*)::INTEGER AS total_produtos,
                COUNT(*) FILTER (WHERE ativo = TRUE)::INTEGER AS produtos_ativos,
                COUNT(*) FILTER (WHERE estoque_atual <= 0)::INTEGER AS produtos_zerados,
                COUNT(*) FILTER (WHERE estoque_atual > 0 AND estoque_atual <= estoque_minimo)::INTEGER AS produtos_criticos,
                COUNT(*) FILTER (WHERE estoque_atual <= estoque_minimo)::INTEGER AS total_alertas_reposicao,
                COUNT(*) FILTER (WHERE estoque_atual > estoque_minimo)::INTEGER AS produtos_normais,
                COALESCE(SUM(estoque_atual), 0)::NUMERIC(14, 2) AS total_itens_fisicos,
                COALESCE(SUM(estoque_atual * preco_custo), 0)::NUMERIC(14, 2) AS valor_total_custo,
                COALESCE(SUM(estoque_atual * preco_venda), 0)::NUMERIC(14, 2) AS valor_total_venda
            FROM produtos
        `;
        const resultado = await pool.query(sql);
        const linha = resultado.rows[0];

        const sqlMovs = `
            SELECT
                COUNT(*)::INTEGER AS total_movimentacoes,
                COUNT(*) FILTER (WHERE tipo = 'ENTRADA')::INTEGER AS total_entradas,
                COUNT(*) FILTER (WHERE tipo = 'SAIDA')::INTEGER AS total_saidas,
                COUNT(*) FILTER (WHERE tipo = 'AJUSTE')::INTEGER AS total_ajustes
            FROM movimentacoes_estoque
        `;
        const resMovs = await pool.query(sqlMovs);
        const movs = resMovs.rows[0];

        return {
            totalProdutos: Number(linha.total_produtos) || 0,
            produtosAtivos: Number(linha.produtos_ativos) || 0,
            produtosZerados: Number(linha.produtos_zerados) || 0,
            produtosCriticos: Number(linha.produtos_criticos) || 0,
            totalAlertasReposicao: Number(linha.total_alertas_reposicao) || 0,
            produtosNormais: Number(linha.produtos_normais) || 0,
            totalItensFisicos: Number(linha.total_itens_fisicos) || 0,
            valorTotalCusto: Number(linha.valor_total_custo) || 0,
            valorTotalVenda: Number(linha.valor_total_venda) || 0,
            totalMovimentacoes: Number(movs.total_movimentacoes) || 0,
            totalEntradas: Number(movs.total_entradas) || 0,
            totalSaidas: Number(movs.total_saidas) || 0,
            totalAjustes: Number(movs.total_ajustes) || 0
        };
    }

    async listarAlertasReposicao() {
        const sql = `
            SELECT
                p.*,
                c.nome AS categoria_nome
            FROM produtos p
            LEFT JOIN categorias c ON c.id = p.categoria_id
            WHERE p.estoque_atual <= p.estoque_minimo
            ORDER BY
                (p.estoque_atual <= 0) DESC,
                (p.estoque_atual - p.estoque_minimo) ASC,
                p.nome ASC
        `;
        const resultado = await pool.query(sql);
        return resultado.rows.map(Produto.deLinhaBanco);
    }

    async listarDistribuicaoPorCategoria() {
        const sql = `
            SELECT
                c.id,
                c.nome,
                COUNT(p.id)::INTEGER AS total_produtos,
                COALESCE(SUM(p.estoque_atual), 0)::NUMERIC(14, 2) AS quantidade_total,
                COALESCE(SUM(p.estoque_atual * p.preco_custo), 0)::NUMERIC(14, 2) AS valor_custo_total,
                COUNT(p.id) FILTER (WHERE p.estoque_atual <= p.estoque_minimo)::INTEGER AS alertas_categoria
            FROM categorias c
            LEFT JOIN produtos p ON p.categoria_id = c.id
            GROUP BY c.id, c.nome
            ORDER BY valor_custo_total DESC, c.nome ASC
        `;
        const resultado = await pool.query(sql);
        return resultado.rows.map((linha) => ({
            id: linha.id,
            nome: linha.nome,
            totalProdutos: Number(linha.total_produtos) || 0,
            quantidadeTotal: Number(linha.quantidade_total) || 0,
            valorCustoTotal: Number(linha.valor_custo_total) || 0,
            alertasCategoria: Number(linha.alertas_categoria) || 0
        }));
    }

    async listarMovimentacoesRecentes(limite = 10) {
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
            ORDER BY m.criado_em DESC, m.id DESC
            LIMIT $1
        `;
        const resultado = await pool.query(sql, [limite]);
        return resultado.rows.map(Movimentacao.deLinhaBanco);
    }
}

module.exports = PainelRepositorio;
