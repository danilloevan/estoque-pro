function paginaProdutos() {
    const base = window.criarLayoutBase(
        'produtos',
        'Cadastro e Gerenciamento de Produtos',
        'Gerencie o catalogo de produtos, precos, categorias e parametros de estoque minimo'
    );

    return {
        ...base,
        carregando: true,
        salvando: false,
        produtos: [],
        categorias: [],
        filtros: {
            busca: '',
            categoriaId: '',
            situacao: 'TODOS',
            ordenarPor: 'NOME'
        },
        modalProdutoAberto: false,
        modalCategoriaAberto: false,
        modoEdicao: false,
        produtoMenuAcoes: null,
        posicaoMenuAcoes: {
            top: 0,
            bottom: 0,
            right: 16,
            abrirAcima: false
        },
        novaCategoria: {
            nome: '',
            descricao: ''
        },
        formulario: {
            id: null,
            codigoSku: '',
            nome: '',
            descricao: '',
            categoriaId: '',
            unidade: 'UN',
            precoCusto: 0,
            precoVenda: 0,
            estoqueAtual: 0,
            estoqueMinimo: 5,
            ativo: true
        },

        async inicializar() {
            await this.inicializarLayout();
            await Promise.all([this.carregarCategorias(), this.carregarProdutos()]);
        },

        async carregarCategorias() {
            try {
                const resposta = await window.categoriaApi.listarTodos();
                this.categorias = resposta.dados || [];
            } catch (erro) {
                this.exibirNotificacao(erro.message, 'erro');
            }
        },

        async carregarProdutos() {
            this.carregando = true;
            this.fecharMenuAcoes();
            try {
                const resposta = await window.produtoApi.listarTodos(this.filtros);
                this.produtos = resposta.dados || [];
            } catch (erro) {
                this.exibirNotificacao(erro.message, 'erro');
            } finally {
                this.carregando = false;
                this.atualizarIcones();
            }
        },

        limparFiltros() {
            this.filtros = {
                busca: '',
                categoriaId: '',
                situacao: 'TODOS',
                ordenarPor: 'NOME'
            };
            this.carregarProdutos();
        },

        alternarMenuAcoes(produto, evento) {
            if (this.produtoMenuAcoes && this.produtoMenuAcoes.id === produto.id) {
                this.fecharMenuAcoes();
                return;
            }

            const botao = evento.currentTarget;
            const retangulo = botao.getBoundingClientRect();
            const rodape = document.getElementById('slot-footer');
            const alturaRodape = rodape ? rodape.offsetHeight : 0;
            const alturaEstimadaMenu = 148;
            const espacoAbaixo = window.innerHeight - alturaRodape - retangulo.bottom;
            const abrirAcima = espacoAbaixo < alturaEstimadaMenu && retangulo.top > alturaEstimadaMenu;

            this.posicaoMenuAcoes = {
                top: Math.round(retangulo.bottom + 6),
                bottom: Math.round(window.innerHeight - retangulo.top + 6),
                right: Math.max(12, Math.round(window.innerWidth - retangulo.right)),
                abrirAcima
            };
            this.produtoMenuAcoes = produto;
        },

        fecharMenuAcoes() {
            this.produtoMenuAcoes = null;
        },

        estiloMenuAcoes() {
            const right = `right: ${this.posicaoMenuAcoes.right}px;`;
            if (this.posicaoMenuAcoes.abrirAcima) {
                return `bottom: ${this.posicaoMenuAcoes.bottom}px; top: auto; ${right}`;
            }
            return `top: ${this.posicaoMenuAcoes.top}px; bottom: auto; ${right}`;
        },

        editarProdutoDoMenu() {
            if (!this.produtoMenuAcoes) return;
            const produto = this.produtoMenuAcoes;
            this.fecharMenuAcoes();
            this.abrirModalEditarProduto(produto);
        },

        excluirProdutoDoMenu() {
            if (!this.produtoMenuAcoes) return;
            const produto = this.produtoMenuAcoes;
            this.fecharMenuAcoes();
            this.excluirProduto(produto);
        },

        abrirModalNovoProduto() {
            this.modoEdicao = false;
            this.formulario = {
                id: null,
                codigoSku: '',
                nome: '',
                descricao: '',
                categoriaId: this.categorias.length > 0 ? this.categorias[0].id : '',
                unidade: 'UN',
                precoCusto: 0,
                precoVenda: 0,
                estoqueAtual: 0,
                estoqueMinimo: 5,
                ativo: true
            };
            this.modalProdutoAberto = true;
            this.atualizarIcones();
        },

        abrirModalEditarProduto(produto) {
            this.modoEdicao = true;
            this.formulario = {
                id: produto.id,
                codigoSku: produto.codigoSku,
                nome: produto.nome,
                descricao: produto.descricao || '',
                categoriaId: produto.categoriaId || '',
                unidade: produto.unidade || 'UN',
                precoCusto: produto.precoCusto,
                precoVenda: produto.precoVenda,
                estoqueAtual: produto.estoqueAtual,
                estoqueMinimo: produto.estoqueMinimo,
                ativo: produto.ativo
            };
            this.modalProdutoAberto = true;
            this.atualizarIcones();
        },

        async salvarProduto() {
            this.salvando = true;
            try {
                const payload = {
                    ...this.formulario,
                    categoriaId: this.formulario.categoriaId ? Number(this.formulario.categoriaId) : null,
                    precoCusto: Number(this.formulario.precoCusto),
                    precoVenda: Number(this.formulario.precoVenda),
                    estoqueAtual: Number(this.formulario.estoqueAtual),
                    estoqueMinimo: Number(this.formulario.estoqueMinimo)
                };

                let resposta;
                if (this.modoEdicao && this.formulario.id) {
                    resposta = await window.produtoApi.atualizar(this.formulario.id, payload);
                } else {
                    resposta = await window.produtoApi.cadastrar(payload);
                }

                this.exibirNotificacao(resposta.mensagem, 'sucesso');
                this.modalProdutoAberto = false;
                await Promise.all([
                    this.carregarProdutos(),
                    this.carregarCategorias(),
                    this.atualizarIndicadoresGlobais()
                ]);
            } catch (erro) {
                this.exibirNotificacao(erro.message, 'erro');
            } finally {
                this.salvando = false;
            }
        },

        async excluirProduto(produto) {
            const confirmar = window.confirm(
                `Tem certeza que deseja excluir o produto "${produto.nome}" (SKU: ${produto.codigoSku})? O historico de movimentacoes deste item tambem sera removido.`
            );
            if (!confirmar) return;

            try {
                const resposta = await window.produtoApi.excluir(produto.id);
                this.exibirNotificacao(resposta.mensagem, 'sucesso');
                await Promise.all([
                    this.carregarProdutos(),
                    this.carregarCategorias(),
                    this.atualizarIndicadoresGlobais()
                ]);
            } catch (erro) {
                this.exibirNotificacao(erro.message, 'erro');
            }
        },

        async salvarNovaCategoria() {
            if (!this.novaCategoria.nome.trim()) {
                this.exibirNotificacao('Informe o nome da categoria.', 'aviso');
                return;
            }
            try {
                const resposta = await window.categoriaApi.cadastrar(this.novaCategoria);
                this.exibirNotificacao(resposta.mensagem, 'sucesso');
                this.novaCategoria = { nome: '', descricao: '' };
                this.modalCategoriaAberto = false;
                await this.carregarCategorias();
                if (resposta.dados && resposta.dados.id) {
                    this.formulario.categoriaId = resposta.dados.id;
                }
            } catch (erro) {
                this.exibirNotificacao(erro.message, 'erro');
            }
        }
    };
}
