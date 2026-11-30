function paginaMovimentacoes() {
    const base = window.criarLayoutBase(
        'movimentacoes',
        'Movimentacoes de Estoque',
        'Registre entradas de mercadoria, saidas/requisicoes e ajustes de inventario com calculo transacional'
    );

    return {
        ...base,
        carregando: true,
        registrando: false,
        produtos: [],
        movimentacoes: [],
        filtros: {
            produtoId: '',
            tipo: 'TODOS',
            busca: ''
        },
        motivosPorTipo: {
            ENTRADA: [
                'Compra de Fornecedor',
                'Reposicao de Estoque Minimo',
                'Devolucao de Cliente / Setor',
                'Bonificacao / Doacao'
            ],
            SAIDA: [
                'Venda / Requisicao Interna',
                'Uso em Laboratorio / Setor',
                'Perda / Avaria',
                'Transferencia Externa'
            ],
            AJUSTE: [
                'Conferencia de Inventario Fisico',
                'Correcao de Lancamento',
                'Auditoria Periodica'
            ]
        },
        formulario: {
            produtoId: '',
            tipo: 'ENTRADA',
            quantidade: 1,
            motivo: 'Compra de Fornecedor',
            observacao: ''
        },

        async inicializar() {
            await this.inicializarLayout();
            await Promise.all([this.carregarProdutos(), this.carregarMovimentacoes()]);

            const params = new URLSearchParams(window.location.search);
            const produtoIdUrl = params.get('produtoId');
            const tipoUrl = params.get('tipo');

            if (produtoIdUrl) {
                this.formulario.produtoId = Number(produtoIdUrl);
            } else if (this.produtos.length > 0) {
                this.formulario.produtoId = this.produtos[0].id;
            }

            if (tipoUrl && ['ENTRADA', 'SAIDA', 'AJUSTE'].includes(tipoUrl.toUpperCase())) {
                this.selecionarTipo(tipoUrl.toUpperCase());
            }
        },

        async carregarProdutos() {
            try {
                const resposta = await window.produtoApi.listarTodos();
                this.produtos = resposta.dados || [];
            } catch (erro) {
                this.exibirNotificacao(erro.message, 'erro');
            }
        },

        async carregarMovimentacoes() {
            this.carregando = true;
            try {
                const resposta = await window.movimentacaoApi.listarTodos(this.filtros);
                this.movimentacoes = resposta.dados || [];
            } catch (erro) {
                this.exibirNotificacao(erro.message, 'erro');
            } finally {
                this.carregando = false;
                this.atualizarIcones();
            }
        },

        selecionarTipo(novoTipo) {
            this.formulario.tipo = novoTipo;
            const listaMotivos = this.motivosPorTipo[novoTipo] || [];
            this.formulario.motivo = listaMotivos[0] || '';
            if (novoTipo === 'AJUSTE' && this.produtoSelecionado) {
                this.formulario.quantidade = Math.max(0, Math.trunc(Number(this.produtoSelecionado.estoqueAtual) || 0));
            } else {
                this.formulario.quantidade = 1;
            }
        },

        normalizarQuantidadeInteira(evento) {
            const apenasDigitos = String(evento.target.value || '').replace(/\D/g, '');
            evento.target.value = apenasDigitos;
            this.formulario.quantidade = apenasDigitos === '' ? '' : parseInt(apenasDigitos, 10);
        },

        get produtoSelecionado() {
            if (!this.formulario.produtoId) return null;
            return this.produtos.find((p) => p.id === Number(this.formulario.produtoId)) || null;
        },

        get previsaoSaldo() {
            const prod = this.produtoSelecionado;
            if (!prod) return { saldoNovo: 0, valido: true, alertaReposicao: false };

            const qtd = Math.trunc(Number(this.formulario.quantidade) || 0);
            let saldoNovo = prod.estoqueAtual;

            if (this.formulario.tipo === 'ENTRADA') {
                saldoNovo = prod.estoqueAtual + qtd;
            } else if (this.formulario.tipo === 'SAIDA') {
                saldoNovo = prod.estoqueAtual - qtd;
            } else if (this.formulario.tipo === 'AJUSTE') {
                saldoNovo = qtd;
            }

            saldoNovo = Number(saldoNovo.toFixed(2));
            return {
                saldoAnterior: prod.estoqueAtual,
                saldoNovo,
                estoqueMinimo: prod.estoqueMinimo,
                valido: saldoNovo >= 0,
                alertaReposicao: saldoNovo <= prod.estoqueMinimo
            };
        },

        async registrarMovimentacao() {
            if (!this.formulario.produtoId) {
                this.exibirNotificacao('Selecione um produto.', 'aviso');
                return;
            }

            const quantidade = Number(this.formulario.quantidade);
            if (
                this.formulario.quantidade === '' ||
                !Number.isInteger(quantidade) ||
                (this.formulario.tipo === 'AJUSTE' ? quantidade < 0 : quantidade < 1)
            ) {
                this.exibirNotificacao('A quantidade deve ser um numero inteiro valido.', 'aviso');
                return;
            }

            this.registrando = true;
            try {
                const resposta = await window.movimentacaoApi.registrar({
                    produtoId: Number(this.formulario.produtoId),
                    tipo: this.formulario.tipo,
                    quantidade,
                    motivo: this.formulario.motivo,
                    observacao: this.formulario.observacao
                });

                this.exibirNotificacao(
                    resposta.mensagem,
                    resposta.alertaReposicao ? 'aviso' : 'sucesso'
                );

                this.formulario.observacao = '';
                if (this.formulario.tipo !== 'AJUSTE') {
                    this.formulario.quantidade = 1;
                }

                await Promise.all([
                    this.carregarProdutos(),
                    this.carregarMovimentacoes(),
                    this.atualizarIndicadoresGlobais()
                ]);
            } catch (erro) {
                this.exibirNotificacao(erro.message, 'erro');
            } finally {
                this.registrando = false;
            }
        }
    };
}
