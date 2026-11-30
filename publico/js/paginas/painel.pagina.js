function paginaPainel() {
    const base = window.criarLayoutBase(
        'painel',
        'Painel Geral & Alertas de Reposicao',
        'Monitoramento em tempo real de saldos criticos, produtos zerados e movimentacoes'
    );

    return {
        ...base,
        carregando: true,
        filtroSituacaoAlerta: 'TODOS',
        buscaAlerta: '',
        metricas: {
            totalProdutos: 0,
            produtosAtivos: 0,
            produtosZerados: 0,
            produtosCriticos: 0,
            totalAlertasReposicao: 0,
            produtosNormais: 0,
            totalItensFisicos: 0,
            valorTotalCusto: 0,
            valorTotalVenda: 0,
            totalMovimentacoes: 0,
            totalEntradas: 0,
            totalSaidas: 0,
            totalAjustes: 0
        },
        alertasReposicao: [],
        resumoCategorias: [],
        movimentacoesRecentes: [],
        modalReposicaoAberto: false,
        salvandoReposicao: false,
        formularioReposicao: {
            produtoId: null,
            produtoNome: '',
            produtoSku: '',
            unidade: 'UN',
            estoqueAtual: 0,
            estoqueMinimo: 0,
            quantidade: 10,
            motivo: 'Reposicao de Estoque Minimo',
            observacao: ''
        },

        async inicializar() {
            await this.inicializarLayout();
            await this.carregarDadosPainel();
        },

        async carregarDadosPainel() {
            this.carregando = true;
            try {
                const resposta = await window.painelApi.obterResumo();
                const dados = resposta.dados;
                this.metricas = dados.metricas;
                this.alertasReposicao = dados.alertasReposicao || [];
                this.resumoCategorias = dados.resumoCategorias || [];
                this.movimentacoesRecentes = dados.movimentacoesRecentes || [];

                this.resumoGlobal.totalAlertas = this.metricas.totalAlertasReposicao;
                this.resumoGlobal.zerados = this.metricas.produtosZerados;
                this.resumoGlobal.criticos = this.metricas.produtosCriticos;
                this.alertasTopo = this.alertasReposicao;
            } catch (erro) {
                this.exibirNotificacao(erro.message, 'erro');
            } finally {
                this.carregando = false;
                this.atualizarIcones();
            }
        },

        get alertasFiltrados() {
            return this.alertasReposicao.filter((item) => {
                if (this.filtroSituacaoAlerta !== 'TODOS' && item.situacaoEstoque !== this.filtroSituacaoAlerta) {
                    return false;
                }
                if (this.buscaAlerta.trim() !== '') {
                    const termo = this.buscaAlerta.toLowerCase();
                    return (
                        item.nome.toLowerCase().includes(termo) ||
                        item.codigoSku.toLowerCase().includes(termo) ||
                        (item.categoriaNome || '').toLowerCase().includes(termo)
                    );
                }
                return true;
            });
        },

        abrirModalReposicaoRapida(produto) {
            const sugestao = Math.max(Math.ceil(produto.estoqueMinimo - produto.estoqueAtual) + 5, 5);
            this.formularioReposicao = {
                produtoId: produto.id,
                produtoNome: produto.nome,
                produtoSku: produto.codigoSku,
                unidade: produto.unidade,
                estoqueAtual: produto.estoqueAtual,
                estoqueMinimo: produto.estoqueMinimo,
                quantidade: sugestao,
                motivo: 'Reposicao de Estoque Minimo',
                observacao: `Reposicao rapida a partir do painel de alertas`
            };
            this.modalReposicaoAberto = true;
            this.atualizarIcones();
        },

        normalizarQuantidadeReposicao(evento) {
            const apenasDigitos = String(evento.target.value || '').replace(/\D/g, '');
            evento.target.value = apenasDigitos;
            this.formularioReposicao.quantidade = apenasDigitos === '' ? '' : parseInt(apenasDigitos, 10);
        },

        async confirmarReposicaoRapida() {
            if (!this.formularioReposicao.produtoId) return;

            const quantidade = Number(this.formularioReposicao.quantidade);
            if (this.formularioReposicao.quantidade === '' || !Number.isInteger(quantidade) || quantidade < 1) {
                this.exibirNotificacao('Informe uma quantidade inteira valida (minimo 1).', 'aviso');
                return;
            }

            this.salvandoReposicao = true;
            try {
                const resposta = await window.movimentacaoApi.registrar({
                    produtoId: this.formularioReposicao.produtoId,
                    tipo: 'ENTRADA',
                    quantidade,
                    motivo: this.formularioReposicao.motivo,
                    observacao: this.formularioReposicao.observacao
                });

                this.exibirNotificacao(resposta.mensagem, resposta.alertaReposicao ? 'aviso' : 'sucesso');
                this.modalReposicaoAberto = false;
                await this.carregarDadosPainel();
            } catch (erro) {
                this.exibirNotificacao(erro.message, 'erro');
            } finally {
                this.salvandoReposicao = false;
            }
        }
    };
}
