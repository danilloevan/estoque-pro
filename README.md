# Sistema de Controle de Estoque

Trabalho Final da disciplina de **Linguagem de Programação Script** — Universidade Federal do Ceará (UFC).

- **Aluno:** Danillo Evangelista Cabral
- **Matrícula:** 387967

Aplicação web full-stack para gerenciamento de estoque, permitindo o controle de produtos, categorias, entradas e saídas, consultas e importação via planilhas.

## Funcionalidades

- **Painel Geral (Dashboard):** resumo de indicadores do estoque, alertas de estoque baixo e últimas movimentações.
- **Produtos e Categorias:** cadastro, edição, exclusão e listagem de produtos e categorias.
- **Movimentações:** registro de entradas e saídas de mercadorias com atualização automática de saldo.
- **Consultas:** busca e filtragem avançada de produtos e histórico.
- **Importação de Planilhas:** cadastro e atualização de produtos em lote via arquivos `.csv` ou `.xlsx` (modelos disponíveis na pasta `exemplos/`).

## Tecnologias Utilizadas

- **Back-end:** Node.js, Express, Multer, SheetJS (`xlsx`)
- **Banco de Dados:** PostgreSQL (via Docker) e driver `pg`
- **Front-end:** HTML5, Tailwind CSS, JavaScript e Alpine.js (com ícones Lucide)

## Pré-requisitos

- [Node.js](https://nodejs.org/) (v18 ou superior)
- [Docker](https://www.docker.com/) e Docker Compose (ou uma instância local do PostgreSQL)

## Como Executar

1. **Instale as dependências:**
   ```bash
   npm install
   ```

2. **Configure as variáveis de ambiente:**
   Copie o arquivo `.env.example` para `.env` (caso ainda não exista):
   ```bash
   cp .env.example .env
   ```

3. **Inicie o banco de dados PostgreSQL com Docker:**
   ```bash
   docker compose up -d
   ```

4. **Inicie o servidor:**
   ```bash
   npm start
   ```
   *(Para modo de desenvolvimento com recarregamento automático, use `npm run dev`)*

5. **Acesse no navegador:**
   Abra `http://localhost:3000` (o esquema do banco de dados é verificado e inicializado automaticamente ao subir o servidor).

## Estrutura do Projeto

```text
├── banco_dados/      # Script SQL de inicialização
├── exemplos/         # Planilhas de exemplo (.csv e .xlsx) para importação
├── publico/          # Front-end (HTML, Tailwind CSS e Alpine.js)
├── src/
│   ├── compartilhado/# Tratamento de erros e middlewares (upload, etc.)
│   ├── configuracao/ # Conexão e sincronização com o PostgreSQL
│   ├── modulos/      # Regras de negócio, rotas e repositórios (categorias, produtos, movimentacoes, painel)
│   ├── app.js        # Configuração do Express e rotas da API
│   └── servidor.js   # Ponto de entrada da aplicação
├── docker-compose.yml
└── package.json
```
