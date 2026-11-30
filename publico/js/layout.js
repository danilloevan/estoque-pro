(function () {
    const ITENS_MENU = [
        {
            id: 'painel',
            rotulo: 'Painel & Alertas',
            subtitulo: 'Visao geral e reposicao',
            href: '/index.html',
            icone: 'layout-dashboard'
        },
        {
            id: 'produtos',
            rotulo: 'Cadastro de Produtos',
            subtitulo: 'Catalogo e estoque minimo',
            href: '/produtos.html',
            icone: 'package'
        },
        {
            id: 'movimentacoes',
            rotulo: 'Movimentacoes',
            subtitulo: 'Entradas, saidas e ajustes',
            href: '/movimentacoes.html',
            icone: 'arrow-left-right'
        },
        {
            id: 'importacao',
            rotulo: 'Importar Planilha',
            subtitulo: 'Carga em lote CSV / Excel',
            href: '/importacao.html',
            icone: 'file-spreadsheet'
        },
        {
            id: 'consultas',
            rotulo: 'Consultas Avancadas',
            subtitulo: 'Filtros, historico e CSV',
            href: '/consultas.html',
            icone: 'search-check'
        }
    ];

    function renderizarShellCompartilhado() {
        const containerSidebar = document.getElementById('slot-sidebar');
        const containerTopbar = document.getElementById('slot-topbar');
        const containerFooter = document.getElementById('slot-footer');
        const containerToasts = document.getElementById('slot-toasts');

        if (containerSidebar) {
            containerSidebar.className = 'lg:flex lg:shrink-0';
            containerSidebar.innerHTML = `
                <!-- Overlay Mobile -->
                <div
                    x-show="menuMobileAberto"
                    x-transition.opacity
                    @click="menuMobileAberto = false"
                    class="fixed inset-0 bg-slate-950/60 backdrop-blur-xs z-30 lg:hidden"
                    style="display: none;"
                ></div>

                <!-- Sidebar Principal -->
                <aside
                    :class="menuMobileAberto ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'"
                    class="fixed lg:static inset-y-0 left-0 z-40 w-72 h-full bg-slate-900 text-slate-100 flex flex-col border-r border-slate-800 transition-transform duration-200 ease-in-out shrink-0 select-none"
                >
                    <!-- Cabecalho da Marca -->
                    <div class="h-16 px-5 flex items-center justify-between border-b border-slate-800/80 bg-slate-950/40 shrink-0">
                        <a href="/index.html" class="flex items-center gap-3 group">
                            <div class="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500 to-blue-600 flex items-center justify-center shadow-lg shadow-indigo-500/25 group-hover:scale-105 transition">
                                <i data-lucide="boxes" class="w-5 h-5 text-white"></i>
                            </div>
                            <div>
                                <div class="font-bold text-sm tracking-wide text-white flex items-center gap-1.5">
                                    <span>EstoquePro</span>
                                    <span class="text-[10px] font-semibold uppercase px-1.5 py-0.5 rounded bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">UFC</span>
                                </div>
                                <p class="text-[11px] text-slate-400">Controle de Estoque & Alertas</p>
                            </div>
                        </a>
                        <button
                            @click="menuMobileAberto = false"
                            class="lg:hidden p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800"
                            title="Fechar menu"
                        >
                            <i data-lucide="x" class="w-5 h-5"></i>
                        </button>
                    </div>

                    <!-- Resumo Rapido na Sidebar -->
                    <div class="px-4 pt-4 pb-2 shrink-0">
                        <div class="rounded-xl bg-slate-800/60 border border-slate-700/60 p-3">
                            <div class="flex items-center justify-between text-xs text-slate-400 mb-1">
                                <span>Status de Reposicao</span>
                                <span
                                    class="inline-flex items-center gap-1 font-semibold"
                                    :class="resumoGlobal.totalAlertas > 0 ? 'text-amber-400' : 'text-emerald-400'"
                                >
                                    <span class="w-2 h-2 rounded-full" :class="resumoGlobal.totalAlertas > 0 ? 'bg-amber-400 animate-pulse' : 'bg-emerald-400'"></span>
                                    <span x-text="resumoGlobal.totalAlertas > 0 ? resumoGlobal.totalAlertas + ' alerta(s)' : 'Regular'"></span>
                                </span>
                            </div>
                            <div class="grid grid-cols-2 gap-2 mt-2 pt-2 border-t border-slate-700/60 text-center">
                                <div class="bg-slate-900/60 rounded-lg py-1.5 px-2">
                                    <div class="text-[10px] text-slate-400 uppercase">Zerados</div>
                                    <div class="text-sm font-bold text-rose-400" x-text="resumoGlobal.zerados">0</div>
                                </div>
                                <div class="bg-slate-900/60 rounded-lg py-1.5 px-2">
                                    <div class="text-[10px] text-slate-400 uppercase">Criticos</div>
                                    <div class="text-sm font-bold text-amber-400" x-text="resumoGlobal.criticos">0</div>
                                </div>
                            </div>
                        </div>
                    </div>

                    <!-- Links de Navegacao -->
                    <nav class="flex-1 min-h-0 px-3 py-3 space-y-1 overflow-y-auto">
                        <div class="px-3 pb-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                            Modulos do Sistema
                        </div>
                        <template x-for="item in itensMenu" :key="item.id">
                            <a
                                :href="item.href"
                                class="flex items-center justify-between px-3 py-2.5 rounded-xl transition-all duration-150 group"
                                :class="paginaAtiva === item.id
                                    ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/25 font-medium'
                                    : 'text-slate-300 hover:bg-slate-800/80 hover:text-white'"
                            >
                                <div class="flex items-center gap-3 min-w-0">
                                    <div
                                        class="w-8 h-8 rounded-lg flex items-center justify-center shrink-0 transition"
                                        :class="paginaAtiva === item.id
                                            ? 'bg-white/15 text-white'
                                            : 'bg-slate-800 text-slate-400 group-hover:text-white group-hover:bg-slate-700'"
                                    >
                                        <i :data-lucide="item.icone" class="w-4 h-4"></i>
                                    </div>
                                    <div class="truncate">
                                        <div class="text-sm leading-tight truncate" x-text="item.rotulo"></div>
                                        <div
                                            class="text-[11px] truncate"
                                            :class="paginaAtiva === item.id ? 'text-indigo-200' : 'text-slate-400'"
                                            x-text="item.subtitulo"
                                        ></div>
                                    </div>
                                </div>

                                <!-- Badge de Alertas no item Painel -->
                                <template x-if="item.id === 'painel' && resumoGlobal.totalAlertas > 0">
                                    <span
                                        class="ml-2 px-2 py-0.5 text-xs font-bold rounded-full shrink-0"
                                        :class="paginaAtiva === 'painel'
                                            ? 'bg-white text-indigo-700'
                                            : 'bg-rose-500/20 text-rose-300 border border-rose-500/40'"
                                        x-text="resumoGlobal.totalAlertas"
                                    ></span>
                                </template>
                            </a>
                        </template>
                    </nav>
                </aside>
            `;
        }

        if (containerTopbar) {
            containerTopbar.className = 'shrink-0 z-20';
            containerTopbar.innerHTML = `
                <header class="h-16 bg-white border-b border-slate-200 px-4 lg:px-8 flex items-center justify-between shadow-2xs">
                    <div class="flex items-center gap-3 min-w-0">
                        <button
                            @click="menuMobileAberto = true"
                            class="lg:hidden p-2 rounded-lg text-slate-600 hover:text-slate-900 hover:bg-slate-100"
                            title="Abrir menu"
                        >
                            <i data-lucide="menu" class="w-5 h-5"></i>
                        </button>
                        <div class="min-w-0">
                            <h1 class="text-base sm:text-lg font-bold text-slate-900 truncate" x-text="tituloPagina"></h1>
                            <p class="text-xs text-slate-500 hidden sm:block truncate" x-text="subtituloPagina"></p>
                        </div>
                    </div>

                    <div class="flex items-center gap-2.5 sm:gap-3">
                        <!-- Botao Sino de Alertas de Reposicao -->
                        <div class="relative" @click.outside="painelAlertasTopoAberto = false">
                            <button
                                @click="painelAlertasTopoAberto = !painelAlertasTopoAberto"
                                class="relative p-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 transition"
                                title="Alertas de Reposicao de Estoque"
                            >
                                <i data-lucide="bell" class="w-5 h-5"></i>
                                <template x-if="resumoGlobal.totalAlertas > 0">
                                    <span
                                        class="absolute -top-1 -right-1 min-w-[20px] h-5 px-1 rounded-full bg-rose-600 text-white text-[11px] font-bold flex items-center justify-center shadow-xs"
                                        x-text="resumoGlobal.totalAlertas"
                                    ></span>
                                </template>
                            </button>

                            <!-- Dropdown de Alertas -->
                            <div
                                x-show="painelAlertasTopoAberto"
                                x-transition
                                style="display: none;"
                                class="absolute right-0 mt-2 w-80 sm:w-96 bg-white rounded-2xl shadow-xl border border-slate-200 overflow-hidden z-50"
                            >
                                <div class="px-4 py-3 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
                                    <div>
                                        <h3 class="text-xs font-bold uppercase tracking-wider text-slate-600">Alertas de Reposicao</h3>
                                        <p class="text-[11px] text-slate-500">Produtos com saldo igual ou abaixo do minimo</p>
                                    </div>
                                    <span
                                        class="px-2 py-0.5 text-xs font-bold rounded-full bg-rose-100 text-rose-700"
                                        x-text="resumoGlobal.totalAlertas + ' item(ns)'"
                                    ></span>
                                </div>

                                <div class="max-h-72 overflow-y-auto divide-y divide-slate-100">
                                    <template x-if="alertasTopo.length === 0">
                                        <div class="p-6 text-center text-slate-500 text-xs">
                                            Nenhum produto precisa de reposicao no momento.
                                        </div>
                                    </template>
                                    <template x-for="alerta in alertasTopo.slice(0, 6)" :key="alerta.id">
                                        <div class="px-4 py-2.5 hover:bg-slate-50 flex items-center justify-between gap-2">
                                            <div class="min-w-0">
                                                <div class="flex items-center gap-1.5">
                                                    <span class="text-[11px] font-mono font-semibold text-slate-500" x-text="alerta.codigoSku"></span>
                                                    <span
                                                        class="text-[10px] font-bold px-1.5 py-0.5 rounded uppercase"
                                                        :class="alerta.situacaoEstoque === 'ZERADO'
                                                            ? 'bg-rose-100 text-rose-700'
                                                            : 'bg-amber-100 text-amber-800'"
                                                        x-text="alerta.situacaoEstoque"
                                                    ></span>
                                                </div>
                                                <div class="text-xs font-semibold text-slate-800 truncate" x-text="alerta.nome"></div>
                                                <div class="text-[11px] text-slate-500">
                                                    Saldo: <strong x-text="alerta.estoqueAtual"></strong> / Min: <span x-text="alerta.estoqueMinimo"></span> <span x-text="alerta.unidade"></span>
                                                </div>
                                            </div>
                                            <a
                                                :href="'/movimentacoes.html?produtoId=' + alerta.id + '&tipo=ENTRADA'"
                                                class="px-2.5 py-1 rounded-lg text-xs font-semibold bg-indigo-600 hover:bg-indigo-700 text-white transition shrink-0"
                                            >
                                                Repor
                                            </a>
                                        </div>
                                    </template>
                                </div>

                                <div class="px-4 py-2.5 bg-slate-50 border-t border-slate-200 flex items-center justify-between text-xs">
                                    <a href="/index.html" class="font-semibold text-indigo-600 hover:text-indigo-800">
                                        Ver painel de alertas
                                    </a>
                                    <a href="/consultas.html?situacao=REPOSICAO" class="text-slate-600 hover:text-slate-900">
                                        Filtrar todos
                                    </a>
                                </div>
                            </div>
                        </div>
                    </div>
                </header>
            `;
        }

        if (containerFooter) {
            containerFooter.className = 'shrink-0 z-20';
            containerFooter.innerHTML = `
                <footer class="bg-white border-t border-slate-200 px-4 lg:px-8 py-2.5 sm:py-3">
                    <div class="flex flex-col sm:flex-row sm:flex-wrap items-center justify-between gap-x-4 gap-y-1.5 text-xs text-slate-500">
                        <div class="flex flex-wrap items-center justify-center sm:justify-start gap-x-2 gap-y-1 text-center sm:text-left">
                            <span class="font-semibold text-slate-700">EstoquePro UFC</span>
                            <span class="px-1.5 py-0.5 text-[10px] font-semibold rounded bg-slate-100 text-slate-600 border border-slate-200">v1.0</span>
                            <span class="hidden sm:inline text-slate-300">•</span>
                            <span>Trabalho Final — Disciplina: Linguagem de Programacao Script (Item 4)</span>
                        </div>
                        <div class="flex items-center gap-3 shrink-0">
                            <span
                                class="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full font-medium border"
                                :class="statusConexao.online
                                    ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                    : 'bg-rose-50 text-rose-700 border-rose-200'"
                            >
                                <span
                                    class="w-2 h-2 rounded-full"
                                    :class="statusConexao.online ? 'bg-emerald-500' : 'bg-rose-500 animate-pulse'"
                                ></span>
                                <span x-text="statusConexao.online ? 'API & PostgreSQL Online' : 'Banco Offline — Verifique a conexao'"></span>
                            </span>
                            <span class="hidden 2xl:inline text-slate-300">|</span>
                            <span class="hidden 2xl:inline text-slate-400">Node.js + Express + PostgreSQL + Alpine.js</span>
                        </div>
                    </div>
                </footer>
            `;
        }

        if (containerToasts) {
            containerToasts.innerHTML = `
                <div class="fixed bottom-16 right-5 z-50 flex flex-col gap-2.5 max-w-sm w-full pointer-events-none px-4 sm:px-0">
                    <template x-for="notificacao in notificacoes" :key="notificacao.id">
                        <div
                            x-transition:enter="transition ease-out duration-200"
                            x-transition:enter-start="opacity-0 translate-y-2"
                            x-transition:enter-end="opacity-100 translate-y-0"
                            class="pointer-events-auto rounded-xl shadow-lg border p-3.5 flex items-start gap-3 bg-white"
                            :class="{
                                'border-emerald-200 bg-emerald-50/95 text-emerald-950': notificacao.tipo === 'sucesso',
                                'border-rose-200 bg-rose-50/95 text-rose-950': notificacao.tipo === 'erro',
                                'border-amber-200 bg-amber-50/95 text-amber-950': notificacao.tipo === 'aviso',
                                'border-slate-200 bg-white text-slate-900': notificacao.tipo === 'info'
                            }"
                        >
                            <div class="mt-0.5 shrink-0">
                                <template x-if="notificacao.tipo === 'sucesso'">
                                    <span class="w-6 h-6 rounded-full bg-emerald-600 text-white flex items-center justify-center text-xs font-bold">✓</span>
                                </template>
                                <template x-if="notificacao.tipo === 'erro'">
                                    <span class="w-6 h-6 rounded-full bg-rose-600 text-white flex items-center justify-center text-xs font-bold">!</span>
                                </template>
                                <template x-if="notificacao.tipo === 'aviso'">
                                    <span class="w-6 h-6 rounded-full bg-amber-500 text-white flex items-center justify-center text-xs font-bold">!</span>
                                </template>
                            </div>
                            <div class="flex-1 text-xs leading-relaxed">
                                <div class="font-bold" x-text="notificacao.titulo"></div>
                                <div class="mt-0.5 opacity-90" x-text="notificacao.mensagem"></div>
                            </div>
                            <button
                                @click="removerNotificacao(notificacao.id)"
                                class="text-slate-400 hover:text-slate-700 text-xs font-bold px-1"
                            >
                                ✕
                            </button>
                        </div>
                    </template>
                </div>
            `;
        }
    }

    document.addEventListener('DOMContentLoaded', renderizarShellCompartilhado);

    window.criarLayoutBase = function (paginaAtiva, tituloPagina, subtituloPagina = '') {
        return {
            paginaAtiva,
            tituloPagina,
            subtituloPagina,
            itensMenu: ITENS_MENU,
            menuMobileAberto: false,
            painelAlertasTopoAberto: false,
            notificacoes: [],
            statusConexao: {
                online: true
            },
            resumoGlobal: {
                totalAlertas: 0,
                zerados: 0,
                criticos: 0,
                totalProdutos: 0
            },
            alertasTopo: [],

            async inicializarLayout() {
                this.atualizarIcones();
                await this.atualizarIndicadoresGlobais();
                this.atualizarIcones();
            },

            atualizarIcones() {
                setTimeout(() => {
                    if (window.lucide) {
                        window.lucide.createIcons();
                    }
                }, 40);
            },

            async atualizarIndicadoresGlobais() {
                try {
                    const resposta = await window.painelApi.obterResumo();
                    if (resposta && resposta.dados) {
                        const m = resposta.dados.metricas;
                        this.resumoGlobal.totalAlertas = m.totalAlertasReposicao || 0;
                        this.resumoGlobal.zerados = m.produtosZerados || 0;
                        this.resumoGlobal.criticos = m.produtosCriticos || 0;
                        this.resumoGlobal.totalProdutos = m.totalProdutos || 0;
                        this.alertasTopo = resposta.dados.alertasReposicao || [];
                        this.statusConexao.online = true;
                    }
                } catch (erro) {
                    this.statusConexao.online = false;
                }
            },

            exibirNotificacao(mensagem, tipo = 'sucesso', titulo = null) {
                const id = Date.now() + Math.random();
                const titulosPadrao = {
                    sucesso: 'Operacao concluida',
                    erro: 'Falha na operacao',
                    aviso: 'Alerta de Estoque',
                    info: 'Informacao'
                };
                this.notificacoes.push({
                    id,
                    tipo,
                    titulo: titulo || titulosPadrao[tipo] || 'Aviso',
                    mensagem
                });
                setTimeout(() => {
                    this.removerNotificacao(id);
                }, 5000);
            },

            removerNotificacao(id) {
                this.notificacoes = this.notificacoes.filter((n) => n.id !== id);
            },

            formatarMoeda(valor) {
                return window.formatadores.moeda(valor);
            },

            formatarNumero(valor) {
                return window.formatadores.numero(valor);
            },

            formatarDataHora(valor) {
                return window.formatadores.dataHora(valor);
            }
        };
    };
})();
