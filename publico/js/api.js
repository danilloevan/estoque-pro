class ClienteApi {
    constructor(urlBase = '/api') {
        this.urlBase = urlBase;
    }

    montarParametrosConsulta(filtros = {}) {
        const params = new URLSearchParams();
        for (const [chave, valor] of Object.entries(filtros)) {
            if (valor !== undefined && valor !== null && String(valor).trim() !== '') {
                params.append(chave, valor);
            }
        }
        const queryString = params.toString();
        return queryString ? `?${queryString}` : '';
    }

    async requisitar(caminho, opcoes = {}) {
        const config = {
            headers: {
                ...(opcoes.corpoFormData ? {} : { 'Content-Type': 'application/json' }),
                ...(opcoes.headers || {})
            },
            ...opcoes
        };

        const resposta = await fetch(`${this.urlBase}${caminho}`, config);
        const tipoConteudo = resposta.headers.get('content-type') || '';

        let dados = null;
        if (tipoConteudo.includes('application/json')) {
            dados = await resposta.json();
        } else {
            const texto = await resposta.text();
            dados = { sucesso: resposta.ok, mensagem: texto };
        }

        if (!resposta.ok || (dados && dados.sucesso === false)) {
            const mensagemErro = (dados && dados.mensagem) || `Erro HTTP ${resposta.status}`;
            const erro = new Error(mensagemErro);
            erro.codigoStatus = resposta.status;
            erro.detalhes = dados ? dados.detalhes : null;
            throw erro;
        }

        return dados;
    }

    async buscar(caminho, filtros = {}) {
        const sufixo = this.montarParametrosConsulta(filtros);
        return await this.requisitar(`${caminho}${sufixo}`, { method: 'GET' });
    }

    async enviar(caminho, corpo = {}) {
        return await this.requisitar(caminho, {
            method: 'POST',
            body: JSON.stringify(corpo)
        });
    }

    async atualizar(caminho, corpo = {}) {
        return await this.requisitar(caminho, {
            method: 'PUT',
            body: JSON.stringify(corpo)
        });
    }

    async remover(caminho) {
        return await this.requisitar(caminho, {
            method: 'DELETE'
        });
    }

    async enviarArquivo(caminho, formData) {
        return await this.requisitar(caminho, {
            method: 'POST',
            corpoFormData: true,
            body: formData
        });
    }
}

window.api = new ClienteApi('/api');

window.formatadores = {
    moeda(valor) {
        const numero = Number(valor) || 0;
        return numero.toLocaleString('pt-BR', {
            style: 'currency',
            currency: 'BRL'
        });
    },
    numero(valor, casasDecimais = 0) {
        const num = Number(valor) || 0;
        const possuiDecimal = num % 1 !== 0;
        return num.toLocaleString('pt-BR', {
            minimumFractionDigits: possuiDecimal ? 2 : casasDecimais,
            maximumFractionDigits: 2
        });
    },
    dataHora(valorIso) {
        if (!valorIso) return '-';
        const data = new Date(valorIso);
        if (isNaN(data.getTime())) return '-';
        return data.toLocaleString('pt-BR', {
            day: '2-digit',
            month: '2-digit',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    },
    dataCurta(valorIso) {
        if (!valorIso) return '-';
        const data = new Date(valorIso);
        if (isNaN(data.getTime())) return '-';
        return data.toLocaleDateString('pt-BR');
    }
};
