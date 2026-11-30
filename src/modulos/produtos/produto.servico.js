const xlsx = require('xlsx');
const { pool } = require('../../configuracao/banco');
const Produto = require('./produto.dominio');
const ErroAplicacao = require('../../compartilhado/erros/ErroAplicacao');

function normalizarChave(chave) {
    return String(chave || '')
        .replace(/^\uFEFF/, '')
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLowerCase()
        .replace(/[^a-z0-9]/g, '');
}

function removerBomUtf8(buffer) {
    if (
        Buffer.isBuffer(buffer) &&
        buffer.length >= 3 &&
        buffer[0] === 0xef &&
        buffer[1] === 0xbb &&
        buffer[2] === 0xbf
    ) {
        return buffer.subarray(3);
    }
    return buffer;
}

function converterNumeroPlanilha(valor, padrao = 0) {
    if (valor === undefined || valor === null || valor === '') {
        return padrao;
    }
    if (typeof valor === 'number') {
        return isNaN(valor) ? padrao : valor;
    }
    const texto = String(valor)
        .trim()
        .replace(/R\$\s*/gi, '')
        .replace(/\s+/g, '');

    if (texto.includes(',') && texto.includes('.')) {
        const limpo = texto.replace(/\./g, '').replace(',', '.');
        const num = Number(limpo);
        return isNaN(num) ? padrao : num;
    }
    if (texto.includes(',')) {
        const num = Number(texto.replace(',', '.'));
        return isNaN(num) ? padrao : num;
    }
    const num = Number(texto);
    return isNaN(num) ? padrao : num;
}

class ProdutoServico {
    constructor(produtoRepositorio, categoriaRepositorio, movimentacaoRepositorio) {
        this.produtoRepositorio = produtoRepositorio;
        this.categoriaRepositorio = categoriaRepositorio;
        this.movimentacaoRepositorio = movimentacaoRepositorio;
    }

    async listarTodos(filtros = {}) {
        return await this.produtoRepositorio.listarTodos(filtros);
    }

    async buscarPorId(id) {
        const produto = await this.produtoRepositorio.buscarPorId(id);
        if (!produto) {
            throw new ErroAplicacao('Produto nao encontrado.', 404);
        }
        return produto;
    }

    async cadastrar(dados) {
        const cliente = await pool.connect();
        try {
            await cliente.query('BEGIN');

            let categoriaId = dados.categoriaId ? Number(dados.categoriaId) : null;
            if (!categoriaId && dados.categoriaNome) {
                const categoria = await this.categoriaRepositorio.buscarOuCriarPorNome(dados.categoriaNome, cliente);
                categoriaId = categoria ? categoria.id : null;
            }

            const novoProduto = new Produto({
                ...dados,
                categoriaId
            });
            novoProduto.validar();

            const skuExistente = await this.produtoRepositorio.buscarPorSku(novoProduto.codigoSku, cliente);
            if (skuExistente) {
                throw new ErroAplicacao(`Ja existe um produto cadastrado com o codigo SKU "${novoProduto.codigoSku}".`, 409);
            }

            const produtoCriado = await this.produtoRepositorio.criar(novoProduto, cliente);

            if (produtoCriado.estoqueAtual > 0 && this.movimentacaoRepositorio) {
                await this.movimentacaoRepositorio.criar(
                    {
                        produtoId: produtoCriado.id,
                        tipo: 'ENTRADA',
                        quantidade: produtoCriado.estoqueAtual,
                        estoqueAnterior: 0,
                        estoqueNovo: produtoCriado.estoqueAtual,
                        motivo: 'Saldo Inicial no Cadastro',
                        observacao: 'Estoque inicial informado na criacao do produto'
                    },
                    cliente
                );
            }

            await cliente.query('COMMIT');
            return produtoCriado;
        } catch (erro) {
            await cliente.query('ROLLBACK');
            throw erro;
        } finally {
            cliente.release();
        }
    }

    async atualizar(id, dados) {
        const cliente = await pool.connect();
        try {
            await cliente.query('BEGIN');

            const atual = await this.produtoRepositorio.buscarPorId(id, cliente);
            if (!atual) {
                throw new ErroAplicacao('Produto nao encontrado para atualizacao.', 404);
            }

            let categoriaId = dados.categoriaId !== undefined ? (dados.categoriaId ? Number(dados.categoriaId) : null) : atual.categoriaId;
            if (!categoriaId && dados.categoriaNome) {
                const categoria = await this.categoriaRepositorio.buscarOuCriarPorNome(dados.categoriaNome, cliente);
                categoriaId = categoria ? categoria.id : null;
            }

            const produtoAtualizado = new Produto({
                id,
                codigoSku: dados.codigoSku !== undefined ? dados.codigoSku : atual.codigoSku,
                nome: dados.nome !== undefined ? dados.nome : atual.nome,
                descricao: dados.descricao !== undefined ? dados.descricao : atual.descricao,
                categoriaId,
                unidade: dados.unidade !== undefined ? dados.unidade : atual.unidade,
                precoCusto: dados.precoCusto !== undefined ? dados.precoCusto : atual.precoCusto,
                precoVenda: dados.precoVenda !== undefined ? dados.precoVenda : atual.precoVenda,
                estoqueAtual: dados.estoqueAtual !== undefined ? dados.estoqueAtual : atual.estoqueAtual,
                estoqueMinimo: dados.estoqueMinimo !== undefined ? dados.estoqueMinimo : atual.estoqueMinimo,
                ativo: dados.ativo !== undefined ? dados.ativo : atual.ativo
            });

            produtoAtualizado.validar();

            if (produtoAtualizado.codigoSku !== atual.codigoSku) {
                const conflitoSku = await this.produtoRepositorio.buscarPorSku(produtoAtualizado.codigoSku, cliente);
                if (conflitoSku && conflitoSku.id !== Number(id)) {
                    throw new ErroAplicacao(`O codigo SKU "${produtoAtualizado.codigoSku}" ja pertence a outro produto.`, 409);
                }
            }

            const salvo = await this.produtoRepositorio.atualizar(id, produtoAtualizado, cliente);

            if (salvo.estoqueAtual !== atual.estoqueAtual && this.movimentacaoRepositorio) {
                const diferenca = Math.abs(salvo.estoqueAtual - atual.estoqueAtual);
                await this.movimentacaoRepositorio.criar(
                    {
                        produtoId: salvo.id,
                        tipo: 'AJUSTE',
                        quantidade: diferenca,
                        estoqueAnterior: atual.estoqueAtual,
                        estoqueNovo: salvo.estoqueAtual,
                        motivo: 'Ajuste Direto na Edicao do Produto',
                        observacao: `Alteracao direta de ${atual.estoqueAtual} para ${salvo.estoqueAtual}`
                    },
                    cliente
                );
            }

            await cliente.query('COMMIT');
            return salvo;
        } catch (erro) {
            await cliente.query('ROLLBACK');
            throw erro;
        } finally {
            cliente.release();
        }
    }

    async excluir(id) {
        const existente = await this.produtoRepositorio.buscarPorId(id);
        if (!existente) {
            throw new ErroAplicacao('Produto nao encontrado para exclusao.', 404);
        }
        await this.produtoRepositorio.remover(id);
        return existente;
    }

    mapearLinhaPlanilha(linhaBruta, numeroLinha) {
        const mapa = {};
        for (const [chave, valor] of Object.entries(linhaBruta)) {
            mapa[normalizarChave(chave)] = valor;
        }

        const codigoSku =
            mapa.codigosku ||
            mapa.sku ||
            mapa.codigo ||
            mapa.cod ||
            mapa.referencia ||
            '';

        const nome =
            mapa.nome ||
            mapa.produto ||
            mapa.nomeproduto ||
            mapa.item ||
            '';

        const descricao =
            mapa.descricao ||
            mapa.detalhes ||
            mapa.especificacao ||
            '';

        const categoriaNome =
            mapa.categoria ||
            mapa.grupo ||
            mapa.departamento ||
            mapa.setor ||
            'Perifericos e Hardware';

        const unidade =
            mapa.unidade ||
            mapa.un ||
            mapa.und ||
            mapa.medida ||
            'UN';

        const precoCusto = converterNumeroPlanilha(
            mapa.precocusto ?? mapa.custo ?? mapa.valorcusto ?? 0,
            0
        );

        const precoVenda = converterNumeroPlanilha(
            mapa.precovenda ?? mapa.preco ?? mapa.valorvenda ?? mapa.valor ?? precoCusto,
            precoCusto
        );

        const estoqueAtual = converterNumeroPlanilha(
            mapa.estoqueatual ?? mapa.estoque ?? mapa.quantidade ?? mapa.qtd ?? mapa.saldo ?? 0,
            0
        );

        const estoqueMinimo = converterNumeroPlanilha(
            mapa.estoqueminimo ?? mapa.minimo ?? mapa.qtdminima ?? mapa.pontoreposicao ?? 5,
            5
        );

        return {
            numeroLinha,
            codigoSku: String(codigoSku || '').trim().toUpperCase(),
            nome: String(nome || '').trim(),
            descricao: String(descricao || '').trim(),
            categoriaNome: String(categoriaNome || 'Geral').trim(),
            unidade: String(unidade || 'UN').trim().toUpperCase(),
            precoCusto,
            precoVenda,
            estoqueAtual,
            estoqueMinimo
        };
    }

    async importarPlanilha(bufferArquivo, opcoes = {}) {
        if (!bufferArquivo) {
            throw new ErroAplicacao('Nenhum arquivo de planilha foi recebido.', 400);
        }

        const modoEstoque = opcoes.modoEstoque === 'SOMAR' ? 'SOMAR' : 'SUBSTITUIR';

        let pastaTrabalho;
        try {
            const bufferNormalizado = removerBomUtf8(bufferArquivo);
            pastaTrabalho = xlsx.read(bufferNormalizado, {
                type: 'buffer',
                codepage: 65001,
                raw: true
            });
        } catch (erroLeitura) {
            throw new ErroAplicacao('Nao foi possivel ler o arquivo enviado. Verifique se e um CSV ou XLSX valido.', 400);
        }

        const nomePrimeiraAba = pastaTrabalho.SheetNames[0];
        if (!nomePrimeiraAba) {
            throw new ErroAplicacao('A planilha enviada nao possui nenhuma aba de dados.', 400);
        }

        const aba = pastaTrabalho.Sheets[nomePrimeiraAba];
        const linhasBrutas = xlsx.utils.sheet_to_json(aba, { defval: '' });

        if (!linhasBrutas || linhasBrutas.length === 0) {
            throw new ErroAplicacao('A planilha enviada esta vazia ou nao contem cabecalhos validos.', 400);
        }

        const relatorio = {
            totalLinhasLidas: linhasBrutas.length,
            criados: 0,
            atualizados: 0,
            comErro: 0,
            alertasReposicaoGerados: 0,
            modoEstoque,
            itensProcessados: [],
            erros: []
        };

        for (let i = 0; i < linhasBrutas.length; i++) {
            const numeroLinha = i + 2; // +2 considerando cabecalho na linha 1
            const dadosLinha = this.mapearLinhaPlanilha(linhasBrutas[i], numeroLinha);

            if (!dadosLinha.codigoSku && !dadosLinha.nome) {
                continue;
            }

            const cliente = await pool.connect();
            try {
                await cliente.query('BEGIN');

                const categoria = await this.categoriaRepositorio.buscarOuCriarPorNome(
                    dadosLinha.categoriaNome || 'Geral',
                    cliente
                );

                const produtoExistente = await this.produtoRepositorio.buscarPorSku(dadosLinha.codigoSku, cliente);

                if (!produtoExistente) {
                    const novoProduto = new Produto({
                        codigoSku: dadosLinha.codigoSku,
                        nome: dadosLinha.nome,
                        descricao: dadosLinha.descricao,
                        categoriaId: categoria ? categoria.id : null,
                        unidade: dadosLinha.unidade,
                        precoCusto: dadosLinha.precoCusto,
                        precoVenda: dadosLinha.precoVenda,
                        estoqueAtual: dadosLinha.estoqueAtual,
                        estoqueMinimo: dadosLinha.estoqueMinimo,
                        ativo: true
                    });
                    novoProduto.validar();

                    const criado = await this.produtoRepositorio.criar(novoProduto, cliente);

                    if (criado.estoqueAtual > 0 && this.movimentacaoRepositorio) {
                        await this.movimentacaoRepositorio.criar(
                            {
                                produtoId: criado.id,
                                tipo: 'ENTRADA',
                                quantidade: criado.estoqueAtual,
                                estoqueAnterior: 0,
                                estoqueNovo: criado.estoqueAtual,
                                motivo: 'Importacao de Planilha (Novo Produto)',
                                observacao: `Importado da linha ${numeroLinha} da planilha`
                            },
                            cliente
                        );
                    }

                    await cliente.query('COMMIT');
                    relatorio.criados++;
                    if (criado.precisaReposicao) {
                        relatorio.alertasReposicaoGerados++;
                    }
                    relatorio.itensProcessados.push({
                        linha: numeroLinha,
                        acao: 'CRIADO',
                        codigoSku: criado.codigoSku,
                        nome: criado.nome,
                        categoriaNome: criado.categoriaNome,
                        estoqueAnterior: 0,
                        estoqueNovo: criado.estoqueAtual,
                        estoqueMinimo: criado.estoqueMinimo,
                        situacaoEstoque: criado.situacaoEstoque
                    });
                } else {
                    const estoqueAnterior = produtoExistente.estoqueAtual;
                    const estoqueCalculado =
                        modoEstoque === 'SOMAR'
                            ? Number((estoqueAnterior + dadosLinha.estoqueAtual).toFixed(2))
                            : Number(dadosLinha.estoqueAtual);

                    const produtoParaAtualizar = new Produto({
                        id: produtoExistente.id,
                        codigoSku: produtoExistente.codigoSku,
                        nome: dadosLinha.nome || produtoExistente.nome,
                        descricao: dadosLinha.descricao || produtoExistente.descricao,
                        categoriaId: categoria ? categoria.id : produtoExistente.categoriaId,
                        unidade: dadosLinha.unidade || produtoExistente.unidade,
                        precoCusto: dadosLinha.precoCusto >= 0 ? dadosLinha.precoCusto : produtoExistente.precoCusto,
                        precoVenda: dadosLinha.precoVenda >= 0 ? dadosLinha.precoVenda : produtoExistente.precoVenda,
                        estoqueAtual: estoqueCalculado,
                        estoqueMinimo: dadosLinha.estoqueMinimo >= 0 ? dadosLinha.estoqueMinimo : produtoExistente.estoqueMinimo,
                        ativo: true
                    });

                    produtoParaAtualizar.validar();

                    const atualizado = await this.produtoRepositorio.atualizar(
                        produtoExistente.id,
                        produtoParaAtualizar,
                        cliente
                    );

                    const diferenca = Number(Math.abs(atualizado.estoqueAtual - estoqueAnterior).toFixed(2));
                    if (diferenca > 0 && this.movimentacaoRepositorio) {
                        const tipoMovimentacao =
                            modoEstoque === 'SOMAR'
                                ? 'ENTRADA'
                                : atualizado.estoqueAtual > estoqueAnterior
                                ? 'ENTRADA'
                                : 'AJUSTE';

                        await this.movimentacaoRepositorio.criar(
                            {
                                produtoId: atualizado.id,
                                tipo: tipoMovimentacao,
                                quantidade: diferenca,
                                estoqueAnterior,
                                estoqueNovo: atualizado.estoqueAtual,
                                motivo: 'Importacao de Planilha (Atualizacao)',
                                observacao: `Linha ${numeroLinha} (${modoEstoque === 'SOMAR' ? 'Soma de saldo' : 'Substituicao de saldo'})`
                            },
                            cliente
                        );
                    }

                    await cliente.query('COMMIT');
                    relatorio.atualizados++;
                    if (atualizado.precisaReposicao) {
                        relatorio.alertasReposicaoGerados++;
                    }
                    relatorio.itensProcessados.push({
                        linha: numeroLinha,
                        acao: 'ATUALIZADO',
                        codigoSku: atualizado.codigoSku,
                        nome: atualizado.nome,
                        categoriaNome: atualizado.categoriaNome,
                        estoqueAnterior,
                        estoqueNovo: atualizado.estoqueAtual,
                        estoqueMinimo: atualizado.estoqueMinimo,
                        situacaoEstoque: atualizado.situacaoEstoque
                    });
                }
            } catch (erroLinha) {
                await cliente.query('ROLLBACK');
                relatorio.comErro++;
                relatorio.erros.push({
                    linha: numeroLinha,
                    codigoSku: dadosLinha.codigoSku || '(Sem SKU)',
                    nome: dadosLinha.nome || '(Sem Nome)',
                    motivo: erroLinha.message || 'Dados invalidos na linha'
                });
            } finally {
                cliente.release();
            }
        }

        return relatorio;
    }

    gerarPlanilhaModeloBuffer(formato = 'csv') {
        const dadosModelo = [
            {
                codigo_sku: 'HW-501',
                nome: 'Headset USB Profissional com Microfone Noise Cancelling',
                descricao: 'Headset estereo com controle no cabo para videoconferencia',
                categoria: 'Perifericos e Hardware',
                unidade: 'UN',
                preco_custo: 115.00,
                preco_venda: 199.90,
                estoque_atual: 12,
                estoque_minimo: 6
            },
            {
                codigo_sku: 'HW-502',
                nome: 'Webcam Full HD 1080p 60fps com Tampa de Privacidade',
                descricao: 'Webcam USB foco automatico microfone duplo',
                categoria: 'Perifericos e Hardware',
                unidade: 'UN',
                preco_custo: 140.00,
                preco_venda: 239.00,
                estoque_atual: 3,
                estoque_minimo: 8
            },
            {
                codigo_sku: 'CB-503',
                nome: 'Adaptador Hub USB-C 7 em 1 HDMI 4K Rede Gigabit',
                descricao: 'Hub multiportas em aluminio para notebooks',
                categoria: 'Cabos e Conectividade',
                unidade: 'UN',
                preco_custo: 95.00,
                preco_venda: 169.90,
                estoque_atual: 0,
                estoque_minimo: 5
            },
            {
                codigo_sku: 'AR-504',
                nome: 'Pendrive USB 3.2 64GB Metalico Alta Velocidade',
                descricao: 'Pendrive compacto leitura ate 150MB/s',
                categoria: 'Armazenamento e Memoria',
                unidade: 'UN',
                preco_custo: 28.50,
                preco_venda: 54.90,
                estoque_atual: 25,
                estoque_minimo: 10
            },
            {
                codigo_sku: 'ES-505',
                nome: 'Cartucho de Toner Compativel Laser Preto 2000 Paginas',
                descricao: 'Toner de alto rendimento para impressora departamental',
                categoria: 'Suprimentos de Escritorio',
                unidade: 'UN',
                preco_custo: 49.00,
                preco_venda: 92.00,
                estoque_atual: 2,
                estoque_minimo: 6
            }
        ];

        const aba = xlsx.utils.json_to_sheet(dadosModelo);
        const pasta = xlsx.utils.book_new();
        xlsx.utils.book_append_sheet(pasta, aba, 'Produtos_Importacao');

        if (String(formato).toLowerCase() === 'xlsx') {
            return {
                buffer: xlsx.write(pasta, { type: 'buffer', bookType: 'xlsx' }),
                tipoConteudo: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
                nomeArquivo: 'modelo_importacao_produtos_ufc.xlsx'
            };
        }

        const conteudoCsv = xlsx.utils.sheet_to_csv(aba);
        return {
            buffer: Buffer.from('\uFEFF' + conteudoCsv, 'utf8'),
            tipoConteudo: 'text/csv; charset=utf-8',
            nomeArquivo: 'modelo_importacao_produtos_ufc.csv'
        };
    }
}

module.exports = ProdutoServico;
