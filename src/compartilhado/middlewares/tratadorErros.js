const ErroAplicacao = require('../erros/ErroAplicacao');

function tratadorErros(erro, req, res, next) {
    if (erro instanceof ErroAplicacao) {
        return res.status(erro.codigoStatus).json({
            sucesso: false,
            mensagem: erro.mensagem || erro.message,
            detalhes: erro.detalhes || null
        });
    }

    if (erro && erro.code === '23505') {
        return res.status(409).json({
            sucesso: false,
            mensagem: 'Ja existe um registro cadastrado com este identificador ou codigo SKU.',
            detalhes: erro.detail || null
        });
    }

    if (erro && erro.code === '23503') {
        return res.status(400).json({
            sucesso: false,
            mensagem: 'Operacao invalida: referencia a categoria ou produto inexistente.',
            detalhes: erro.detail || null
        });
    }

    console.error('[Erro Interno]:', erro);
    return res.status(500).json({
        sucesso: false,
        mensagem: erro.message || 'Ocorreu um erro interno no servidor.',
        detalhes: null
    });
}

module.exports = tratadorErros;
