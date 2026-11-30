const { pool } = require('../../configuracao/banco');
const Categoria = require('./categoria.dominio');

class CategoriaRepositorio {
    async listarTodas() {
        const sql = `
            SELECT
                c.id,
                c.nome,
                c.descricao,
                c.criado_em,
                COUNT(p.id)::INTEGER AS total_produtos
            FROM categorias c
            LEFT JOIN produtos p ON p.categoria_id = c.id
            GROUP BY c.id
            ORDER BY c.nome ASC
        `;
        const resultado = await pool.query(sql);
        return resultado.rows.map(Categoria.deLinhaBanco);
    }

    async buscarPorId(id) {
        const sql = `
            SELECT id, nome, descricao, criado_em
            FROM categorias
            WHERE id = $1
        `;
        const resultado = await pool.query(sql, [id]);
        return Categoria.deLinhaBanco(resultado.rows[0]);
    }

    async buscarPorNome(nome, clienteTransacao = null) {
        const executor = clienteTransacao || pool;
        const sql = `
            SELECT id, nome, descricao, criado_em
            FROM categorias
            WHERE LOWER(TRIM(nome)) = LOWER(TRIM($1))
            LIMIT 1
        `;
        const resultado = await executor.query(sql, [nome]);
        return Categoria.deLinhaBanco(resultado.rows[0]);
    }

    async criar(categoria, clienteTransacao = null) {
        const executor = clienteTransacao || pool;
        const sql = `
            INSERT INTO categorias (nome, descricao)
            VALUES ($1, $2)
            RETURNING id, nome, descricao, criado_em
        `;
        const resultado = await executor.query(sql, [categoria.nome, categoria.descricao]);
        return Categoria.deLinhaBanco(resultado.rows[0]);
    }

    async buscarOuCriarPorNome(nomeCategoria, clienteTransacao = null) {
        if (!nomeCategoria || !String(nomeCategoria).trim()) {
            return null;
        }
        const nomeLimpo = String(nomeCategoria).trim();
        const existente = await this.buscarPorNome(nomeLimpo, clienteTransacao);
        if (existente) {
            return existente;
        }
        const novaCategoria = new Categoria({
            nome: nomeLimpo,
            descricao: 'Categoria criada automaticamente via importacao de planilha'
        });
        novaCategoria.validar();
        return await this.criar(novaCategoria, clienteTransacao);
    }
}

module.exports = CategoriaRepositorio;
