const multer = require('multer');
const path = require('path');
const ErroAplicacao = require('../erros/ErroAplicacao');

const armazenamentoMemoria = multer.memoryStorage();

const extensoesPermitidas = ['.csv', '.xlsx', '.xls'];

const uploadArquivo = multer({
    storage: armazenamentoMemoria,
    limits: {
        fileSize: 10 * 1024 * 1024 // 10 MB
    },
    fileFilter: (req, arquivo, callback) => {
        const extensao = path.extname(arquivo.originalname || '').toLowerCase();
        if (!extensoesPermitidas.includes(extensao)) {
            return callback(
                new ErroAplicacao(
                    `Formato de arquivo nao suportado (${extensao || 'desconhecido'}). Envie uma planilha .CSV, .XLSX ou .XLS.`,
                    400
                )
            );
        }
        callback(null, true);
    }
});

module.exports = uploadArquivo;
