function paginaImportacao() {
    const base = window.criarLayoutBase(
        'importacao',
        'Importacao de Produtos por Planilha',
        'Importe produtos em lote via arquivo CSV ou Excel (.xlsx) com atualizacao automatica de estoque e alertas'
    );

    return {
        ...base,
        arquivoSelecionado: null,
        arrastandoArquivo: false,
        modoEstoque: 'SOMAR',
        enviando: false,
        relatorioImportacao: null,

        async inicializar() {
            await this.inicializarLayout();
        },

        aoSelecionarArquivoInput(evento) {
            const arquivo = evento.target.files[0];
            if (arquivo) {
                this.arquivoSelecionado = arquivo;
            }
        },

        aoSoltarArquivo(evento) {
            this.arrastandoArquivo = false;
            const arquivo = evento.dataTransfer.files[0];
            if (arquivo) {
                this.arquivoSelecionado = arquivo;
            }
        },

        removerArquivoSelecionado() {
            this.arquivoSelecionado = null;
            const input = document.getElementById('input-planilha');
            if (input) input.value = '';
        },

        formatarTamanhoArquivo(bytes) {
            if (!bytes) return '0 KB';
            const kb = bytes / 1024;
            if (kb < 1024) return `${kb.toFixed(1)} KB`;
            return `${(kb / 1024).toFixed(2)} MB`;
        },

        urlModeloPlanilha(formato) {
            return window.produtoApi.obterUrlModeloPlanilha(formato);
        },

        async executarImportacao() {
            if (!this.arquivoSelecionado) {
                this.exibirNotificacao('Selecione uma planilha .CSV ou .XLSX antes de importar.', 'aviso');
                return;
            }

            this.enviando = true;
            try {
                const resposta = await window.produtoApi.importarPlanilha(
                    this.arquivoSelecionado,
                    this.modoEstoque
                );
                this.relatorioImportacao = resposta.dados;

                let tipoNotificacao = 'sucesso';
                let tituloNotificacao = null;
                if (
                    this.relatorioImportacao.comErro > 0 &&
                    this.relatorioImportacao.criados === 0 &&
                    this.relatorioImportacao.atualizados === 0
                ) {
                    tipoNotificacao = 'erro';
                    tituloNotificacao = 'Falha na importacao';
                } else if (this.relatorioImportacao.comErro > 0) {
                    tipoNotificacao = 'aviso';
                    tituloNotificacao = 'Importacao com erros em linhas';
                } else if (this.relatorioImportacao.alertasReposicaoGerados > 0) {
                    tipoNotificacao = 'aviso';
                }

                this.exibirNotificacao(resposta.mensagem, tipoNotificacao, tituloNotificacao);

                await this.atualizarIndicadoresGlobais();
                this.atualizarIcones();
            } catch (erro) {
                this.exibirNotificacao(erro.message, 'erro');
            } finally {
                this.enviando = false;
            }
        }
    };
}
