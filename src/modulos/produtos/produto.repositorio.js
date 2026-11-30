const { pool } = require('../../configuracao/banco');
const Produto = require('./produto.dominio');

class ProdutoRepositorio {
    async listarTodos(filtros = {}) {
        const condicoes = [];
        const valores = [];
        let indice = 1;

        if (filtros.busca && String(filtros.busca).trim() !== '') {
            condicoes.push(`(p.nome ILIKE $${indice} OR p.codigo_sku ILIKE $${indice} OR COALESCE(p.descricao, '') ILIKE $${indice})`);
            valores.push(`%${String(filtros.busca).trim()}%`);
            indice++;
        }

        if (filtros.categoriaId && Number(filtros.categoriaId) > 0) {
            condicoes.push(`p.categoria_id = $${indice}`);
            valores.push(Number(filtros.categoriaId));
            indice++;
        }

        if (filtros.ativo !== undefined && filtros.ativo !== '' && filtros.ativo !== 'TODOS') {
            const ativoBooleano = filtros.ativo === true || filtros.ativo === 'true' || filtros.ativo === 'ATIVO';
            condicoes.push(`p.ativo = $${indice}`);
            valores.push(ativoBooleano);
            indice++;
        }

        if (filtros.situacao && filtros.situacao !== 'TODOS') {
            const situacao = String(filtros.situacao).toUpperCase();
            if (situacao === 'ZERADO') {
                condicoes.push(`p.estoque_atual <= 0`);
            } else if (situacao === 'CRITICO') {
                condicoes.push(`(p.estoque_atual > 0 AND p.estoque_atual <= p.estoque_minimo)`);
            } else if (situacao === 'REPOSICAO') {
                condicoes.push(`p.estoque_atual <= p.estoque_minimo`);
            } else if (situacao === 'NORMAL') {
                condicoes.push(`p.estoque_atual > p.estoque_minimo`);
            }
        }

        if (filtros.precoMinimo !== undefined && filtros.precoMinimo !== '') {
            condicoes.push(`p.preco_venda >= $${indice}`);
            valores.push(Number(filtros.precoMinimo));
            indice++;
        }

        if (filtros.precoMaximo !== undefined && filtros.precoMaximo !== '') {
            condicoes.push(`p.preco_venda <= $${indice}`);
            valores.push(Number(filtros.precoMaximo));
            indice++;
        }

        const clausulaWhere = condicoes.length > 0 ? `WHERE ${condicoes.join(' AND ')}` : '';

        let ordenacao = 'p.nome ASC';
        switch (filtros.ordenarPor) {
            case 'MENOR_ESTOQUE':
                ordenacao = 'p.estoque_atual ASC, p.nome ASC';
                break;
            case 'MAIOR_ESTOQUE':
                ordenacao = 'p.estoque_atual DESC, p.nome ASC';
                break;
            case 'MAIOR_VALOR':
                ordenacao = '(p.estoque_atual * p.preco_custo) DESC, p.nome ASC';
                break;
            case 'RECENTES':
                ordenacao = 'p.atualizado_em DESC';
                break;
            case 'SKU':
                ordenacao = 'p.codigo_sku ASC';
                break;
            default:
                ordenacao = 'p.nome ASC';
        }

        const sql = `
            SELECT
                p.*,
                c.nome AS categoria_nome
            FROM produtos p
            LEFT JOIN categorias c ON c.id = p.categoria_id
            ${clausulaWhere}
            ORDER BY ${ordenacao}
        `;

        const resultado = await pool.query(sql, valores);
        return resultado.rows.map(Produto.deLinhaBanco);
    }

    async buscarPorId(id, clienteTransacao = null) {
        const executor = clienteTransacao || pool;
        const sql = `
            SELECT
                p.*,
                c.nome AS categoria_nome
            FROM produtos p
            LEFT JOIN categorias c ON c.id = p.categoria_id
            WHERE p.id = $1
        `;
        const resultado = await executor.query(sql, [id]);
        return Produto.deLinhaBanco(resultado.rows[0]);
    }

    async buscarPorSku(codigoSku, clienteTransacao = null) {
        const executor = clienteTransacao || pool;
        const sql = `
            SELECT
                p.*,
                c.nome AS categoria_nome
            FROM produtos p
            LEFT JOIN categorias c ON c.id = p.categoria_id
            WHERE UPPER(TRIM(p.codigo_sku)) = UPPER(TRIM($1))
            LIMIT 1
        `;
        const resultado = await executor.query(sql, [codigoSku]);
        return Produto.deLinhaBanco(resultado.rows[0]);
    }

    async criar(produto, clienteTransacao = null) {
        const executor = clienteTransacao || pool;
        const sql = `
            INSERT INTO produtos (
                codigo_sku,
                nome,
                descricao,
                categoria_id,
                unidade,
                preco_custo,
                preco_venda,
                estoque_atual,
                estoque_minimo,
                ativo
            )
            VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
            RETURNING *
        `;
        const valores = [
            produto.codigoSku,
            produto.nome,
            produto.descricao,
            produto.categoriaId,
            produto.unidade,
            produto.precoCusto,
            produto.precoVenda,
            produto.estoqueAtual,
            produto.estoqueMinimo,
            produto.ativo
        ];
        const resultado = await executor.query(sql, valores);
        return await this.buscarPorId(resultado.rows[0].id, executor);
    }

    async atualizar(id, produto, clienteTransacao = null) {
        const executor = clienteTransacao || pool;
        const sql = `
            UPDATE produtos
            SET
                codigo_sku = $1,
                nome = $2,
                descricao = $3,
                categoria_id = $4,
                unidade = $5,
                preco_custo = $6,
                preco_venda = $7,
                estoque_atual = $8,
                estoque_minimo = $9,
                ativo = $10,
                atualizado_em = CURRENT_TIMESTAMP
            WHERE id = $11
            RETURNING id
        `;
        const valores = [
            produto.codigoSku,
            produto.nome,
            produto.descricao,
            produto.categoriaId,
            produto.unidade,
            produto.precoCusto,
            produto.precoVenda,
            produto.estoqueAtual,
            produto.estoqueMinimo,
            produto.ativo,
            id
        ];
        const resultado = await executor.query(sql, valores);
        if (resultado.rowCount === 0) {
            return null;
        }
        return await this.buscarPorId(id, executor);
    }

    async atualizarSaldoEstoque(id, novoSaldo, clienteTransacao = null) {
        const executor = clienteTransacao || pool;
        const sql = `
            UPDATE produtos
            SET
                estoque_atual = $1,
                atualizado_em = CURRENT_TIMESTAMP
            WHERE id = $2
            RETURNING *
        `;
        const resultado = await executor.query(sql, [novoSaldo, id]);
        return Produto.deLinhaBanco(resultado.rows[0]);
    }

    async remover(id) {
        const sql = `DELETE FROM produtos WHERE id = $1 RETURNING id`;
        const resultado = await pool.query(sql, [id]);
        return resultado.rowCount > 0;
    }
}

module.exports = ProdutoRepositorio;
