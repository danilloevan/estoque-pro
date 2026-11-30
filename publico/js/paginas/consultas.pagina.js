function paginaConsultas() {
    const base = window.criarLayoutBase(
        'consultas',
        'Consultas Avancadas & Relatorios de Estoque',
        'Pesquisa multidimensional de produtos, auditoria de movimentacoes e exportacao para CSV'
    );

    return {
        ...base,
        abaAtiva: 'produtos',
        carregando: true,
        categorias: [],
        produtosFiltrados: [],
        movimentacoesFiltradas: [],
        filtrosProdutos: {
            busca: '',
            categoriaId: '',
            situacao: 'TODOS',
            precoMinimo: '',
            precoMaximo: '',
            ordenarPor: 'MENOR_ESTOQUE'
        },
        filtrosMovimentacoes: {
            busca: '',
            produtoId: '',
            tipo: 'TODOS',
            dataInicio: '',
            dataFim: ''
        },

        async inicializar() {
            await this.inicializarLayout();

            const params = new URLSearchParams(window.location.search);
            const situacaoUrl = params.get('situacao');
            const abaUrl = params.get('aba');

            if (situacaoUrl) {
                this.filtrosProdutos.situacao = situacaoUrl;
            }
            if (abaUrl === 'movimentacoes') {
                this.abaAtiva = 'movimentacoes';
            }

            await Promise.all([
                this.carregarCategorias(),
                this.consultarProdutos(),
                this.consultarMovimentacoes()
            ]);
        },

        async carregarCategorias() {
            try {
                const resposta = await window.categoriaApi.listarTodos();
                this.categorias = resposta.dados || [];
            } catch (erro) {
                this.exibirNotificacao(erro.message, 'erro');
            }
        },

        async consultarProdutos() {
            this.carregando = true;
            try {
                const resposta = await window.produtoApi.listarTodos(this.filtrosProdutos);
                this.produtosFiltrados = resposta.dados || [];
            } catch (erro) {
                this.exibirNotificacao(erro.message, 'erro');
            } finally {
                this.carregando = false;
                this.atualizarIcones();
            }
        },

        async consultarMovimentacoes() {
            this.carregando = true;
            try {
                const resposta = await window.movimentacaoApi.listarTodos(this.filtrosMovimentacoes);
                this.movimentacoesFiltradas = resposta.dados || [];
            } catch (erro) {
                this.exibirNotificacao(erro.message, 'erro');
            } finally {
                this.carregando = false;
                this.atualizarIcones();
            }
        },

        limparFiltrosProdutos() {
            this.filtrosProdutos = {
                busca: '',
                categoriaId: '',
                situacao: 'TODOS',
                precoMinimo: '',
                precoMaximo: '',
                ordenarPor: 'MENOR_ESTOQUE'
            };
            this.consultarProdutos();
        },

        limparFiltrosMovimentacoes() {
            this.filtrosMovimentacoes = {
                busca: '',
                produtoId: '',
                tipo: 'TODOS',
                dataInicio: '',
                dataFim: ''
            };
            this.consultarMovimentacoes();
        },

        get resumoConsultaProdutos() {
            let totalItens = 0;
            let valorCusto = 0;
            let valorVenda = 0;
            let emAlerta = 0;

            for (const p of this.produtosFiltrados) {
                totalItens += Number(p.estoqueAtual) || 0;
                valorCusto += Number(p.valorTotalCusto) || 0;
                valorVenda += Number(p.valorTotalVenda) || 0;
                if (p.precisaReposicao) emAlerta++;
            }

            return {
                quantidadeSkus: this.produtosFiltrados.length,
                totalItens,
                valorCusto,
                valorVenda,
                emAlerta
            };
        },

        exportarProdutosCsv() {
            if (this.produtosFiltrados.length === 0) {
                this.exibirNotificacao('Nao ha produtos listados para exportar.', 'aviso');
                return;
            }

            const cabecalhos = [
                'codigo_sku',
                'nome',
                'categoria',
                'unidade',
                'preco_custo',
                'preco_venda',
                'estoque_atual',
                'estoque_minimo',
                'situacao_estoque',
                'valor_total_custo'
            ];

            const linhas = this.produtosFiltrados.map((p) => [
                `"${p.codigoSku}"`,
                `"${(p.nome || '').replace(/"/g, '""')}"`,
                `"${(p.categoriaNome || '').replace(/"/g, '""')}"`,
                `"${p.unidade}"`,
                p.precoCusto.toFixed(2),
                p.precoVenda.toFixed(2),
                p.estoqueAtual,
                p.estoqueMinimo,
                `"${p.situacaoEstoque}"`,
                p.valorTotalCusto.toFixed(2)
            ]);

            const csv = '\uFEFF' + [cabecalhos.join(';'), ...linhas.map((l) => l.join(';'))].join('\n');
            const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
            const url = URL.createObjectURL(blob);
            const link = document.createElement('a');
            link.href = url;
            link.download = `consulta_estoque_ufc_${new Date().toISOString().slice(0, 10)}.csv`;
            link.click();
            URL.revokeObjectURL(url);
            this.exibirNotificacao('Relatorio CSV de produtos exportado com sucesso!', 'sucesso');
        },

        exportarMovimentacoesCsv() {
            if (this.movimentacoesFiltradas.length === 0) {
                this.exibirNotificacao('Nao ha movimentacoes listadas para exportar.', 'aviso');
                return;
            }

            const cabecalhos = [
                'id',
                'data_hora',
                'codigo_sku',
                'produto',
                'tipo',
                'quantidade',
                'estoque_anterior',
                'estoque_novo',
                'motivo',
                'observacao'
            ];

            const linhas = this.movimentacoesFiltradas.map((m) => [
                m.id,
                `"${this.formatarDataHora(m.criadoEm)}"`,
                `"${m.produtoSku}"`,
                `"${(m.produtoNome || '').replace(/"/g, '""')}"`,
                `"${m.tipo}"`,
                m.quantidade,
                m.estoqueAnterior,
                m.estoqueNovo,
                `"${(m.motivo || '').replace(/"/g, '""')}"`,
                `"${(m.observacao || '').replace(/"/g, '""')}"`
            ]);

            const csv = '\uFEFF' + [cabecalhos.join(';'), ...linhas.map((l) => l.join(';'))].join('\n');
            const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
            const url = URL.createObjectURL(blob);
            const link = document.createElement('a');
            link.href = url;
            link.download = `historico_movimentacoes_ufc_${new Date().toISOString().slice(0, 10)}.csv`;
            link.click();
            URL.revokeObjectURL(url);
            this.exibirNotificacao('Historico CSV de movimentacoes exportado com sucesso!', 'sucesso');
        }
    };
}
