-- Esquema do Sistema de Controle de Estoque (UFC)

CREATE TABLE IF NOT EXISTS categorias (
    id SERIAL PRIMARY KEY,
    nome VARCHAR(100) NOT NULL UNIQUE,
    descricao TEXT,
    criado_em TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS produtos (
    id SERIAL PRIMARY KEY,
    codigo_sku VARCHAR(50) NOT NULL UNIQUE,
    nome VARCHAR(180) NOT NULL,
    descricao TEXT,
    categoria_id INTEGER REFERENCES categorias(id) ON DELETE SET NULL,
    unidade VARCHAR(10) NOT NULL DEFAULT 'UN',
    preco_custo NUMERIC(12, 2) NOT NULL DEFAULT 0.00,
    preco_venda NUMERIC(12, 2) NOT NULL DEFAULT 0.00,
    estoque_atual NUMERIC(12, 2) NOT NULL DEFAULT 0,
    estoque_minimo NUMERIC(12, 2) NOT NULL DEFAULT 5,
    ativo BOOLEAN NOT NULL DEFAULT TRUE,
    criado_em TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    atualizado_em TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS movimentacoes_estoque (
    id SERIAL PRIMARY KEY,
    produto_id INTEGER NOT NULL REFERENCES produtos(id) ON DELETE CASCADE,
    tipo VARCHAR(20) NOT NULL CHECK (tipo IN ('ENTRADA', 'SAIDA', 'AJUSTE')),
    quantidade NUMERIC(12, 2) NOT NULL,
    estoque_anterior NUMERIC(12, 2) NOT NULL,
    estoque_novo NUMERIC(12, 2) NOT NULL,
    motivo VARCHAR(120) NOT NULL,
    observacao TEXT,
    criado_em TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_produtos_sku ON produtos(codigo_sku);
CREATE INDEX IF NOT EXISTS idx_produtos_categoria ON produtos(categoria_id);
CREATE INDEX IF NOT EXISTS idx_movimentacoes_produto ON movimentacoes_estoque(produto_id);
CREATE INDEX IF NOT EXISTS idx_movimentacoes_criado_em ON movimentacoes_estoque(criado_em DESC);

-- Dados iniciais de categorias
INSERT INTO categorias (nome, descricao) VALUES
    ('Perifericos e Hardware', 'Teclados, mouses, monitores e componentes internos'),
    ('Cabos e Conectividade', 'Cabos HDMI, rede, adaptadores e roteadores'),
    ('Suprimentos de Escritorio', 'Papelaria, toners, cartuchos e organizadores'),
    ('Armazenamento e Memoria', 'SSDs, HDs externos, pendrives e memorias RAM'),
    ('Equipamentos de Rede', 'Switches, pontos de acesso e ferramentas de rede')
ON CONFLICT (nome) DO NOTHING;

-- Dados iniciais de produtos (incluindo itens normais, criticos e zerados para demonstracao de alertas)
INSERT INTO produtos (codigo_sku, nome, descricao, categoria_id, unidade, preco_custo, preco_venda, estoque_atual, estoque_minimo, ativo)
SELECT 'HW-001', 'Teclado Mecanico ABNT2 Switch Marrom', 'Teclado mecanico iluminado padrao brasileiro', c.id, 'UN', 145.00, 249.90, 18, 8, TRUE
FROM categorias c WHERE c.nome = 'Perifericos e Hardware'
ON CONFLICT (codigo_sku) DO NOTHING;

INSERT INTO produtos (codigo_sku, nome, descricao, categoria_id, unidade, preco_custo, preco_venda, estoque_atual, estoque_minimo, ativo)
SELECT 'HW-002', 'Mouse Optico Ergonomico Sem Fio', 'Mouse 2400 DPI com receptor USB nano', c.id, 'UN', 48.00, 89.90, 4, 10, TRUE
FROM categorias c WHERE c.nome = 'Perifericos e Hardware'
ON CONFLICT (codigo_sku) DO NOTHING;

INSERT INTO produtos (codigo_sku, nome, descricao, categoria_id, unidade, preco_custo, preco_venda, estoque_atual, estoque_minimo, ativo)
SELECT 'HW-003', 'Monitor LED 24 Polegadas IPS Full HD', 'Monitor 75Hz com conexoes HDMI e DisplayPort', c.id, 'UN', 520.00, 799.00, 0, 5, TRUE
FROM categorias c WHERE c.nome = 'Perifericos e Hardware'
ON CONFLICT (codigo_sku) DO NOTHING;

INSERT INTO produtos (codigo_sku, nome, descricao, categoria_id, unidade, preco_custo, preco_venda, estoque_atual, estoque_minimo, ativo)
SELECT 'CB-101', 'Cabo HDMI 2.0 Ultra HD 4K 2 Metros', 'Cabo blindado com conectores banhados a ouro', c.id, 'UN', 14.50, 34.90, 35, 15, TRUE
FROM categorias c WHERE c.nome = 'Cabos e Conectividade'
ON CONFLICT (codigo_sku) DO NOTHING;

INSERT INTO produtos (codigo_sku, nome, descricao, categoria_id, unidade, preco_custo, preco_venda, estoque_atual, estoque_minimo, ativo)
SELECT 'CB-102', 'Patch Cord Cat6 UTP 3 Metros Azul', 'Cabo de rede certificado gigabit', c.id, 'UN', 9.80, 22.00, 6, 12, TRUE
FROM categorias c WHERE c.nome = 'Cabos e Conectividade'
ON CONFLICT (codigo_sku) DO NOTHING;

INSERT INTO produtos (codigo_sku, nome, descricao, categoria_id, unidade, preco_custo, preco_venda, estoque_atual, estoque_minimo, ativo)
SELECT 'AR-201', 'SSD NVMe M.2 512GB PCIe 3.0', 'Leitura ate 3200MB/s e gravacao 2100MB/s', c.id, 'UN', 185.00, 319.90, 3, 6, TRUE
FROM categorias c WHERE c.nome = 'Armazenamento e Memoria'
ON CONFLICT (codigo_sku) DO NOTHING;

INSERT INTO produtos (codigo_sku, nome, descricao, categoria_id, unidade, preco_custo, preco_venda, estoque_atual, estoque_minimo, ativo)
SELECT 'AR-202', 'Memoria RAM DDR4 8GB 3200MHz Desktop', 'Modulo de memoria com dissipador termico', c.id, 'UN', 110.00, 189.00, 14, 6, TRUE
FROM categorias c WHERE c.nome = 'Armazenamento e Memoria'
ON CONFLICT (codigo_sku) DO NOTHING;

INSERT INTO produtos (codigo_sku, nome, descricao, categoria_id, unidade, preco_custo, preco_venda, estoque_atual, estoque_minimo, ativo)
SELECT 'ES-301', 'Resma Papel Sulfite A4 75g 500 Folhas', 'Papel alcalino branco para impressao laser e jato', c.id, 'PCT', 19.90, 32.50, 0, 20, TRUE
FROM categorias c WHERE c.nome = 'Suprimentos de Escritorio'
ON CONFLICT (codigo_sku) DO NOTHING;

INSERT INTO produtos (codigo_sku, nome, descricao, categoria_id, unidade, preco_custo, preco_venda, estoque_atual, estoque_minimo, ativo)
SELECT 'RD-401', 'Switch Gigabit 8 Portas 10/100/1000 Mbps', 'Switch de mesa plug and play gabinete metalico', c.id, 'UN', 115.00, 195.00, 9, 4, TRUE
FROM categorias c WHERE c.nome = 'Equipamentos de Rede'
ON CONFLICT (codigo_sku) DO NOTHING;

-- Movimentacoes iniciais caso a tabela esteja vazia
INSERT INTO movimentacoes_estoque (produto_id, tipo, quantidade, estoque_anterior, estoque_novo, motivo, observacao)
SELECT p.id, 'ENTRADA', 20, 0, 20, 'Compra de Fornecedor', 'Nota fiscal NF-1042 - lote inicial'
FROM produtos p
WHERE p.codigo_sku = 'HW-001'
  AND NOT EXISTS (SELECT 1 FROM movimentacoes_estoque);

INSERT INTO movimentacoes_estoque (produto_id, tipo, quantidade, estoque_anterior, estoque_novo, motivo, observacao)
SELECT p.id, 'SAIDA', 2, 20, 18, 'Venda / Requisicao Interna', 'Saida para laboratorio de informatica'
FROM produtos p
WHERE p.codigo_sku = 'HW-001'
  AND (SELECT COUNT(*) FROM movimentacoes_estoque) < 2;

INSERT INTO movimentacoes_estoque (produto_id, tipo, quantidade, estoque_anterior, estoque_novo, motivo, observacao)
SELECT p.id, 'SAIDA', 6, 10, 4, 'Venda / Requisicao Interna', 'Pedido setor administrativo'
FROM produtos p
WHERE p.codigo_sku = 'HW-002'
  AND (SELECT COUNT(*) FROM movimentacoes_estoque) < 3;

INSERT INTO movimentacoes_estoque (produto_id, tipo, quantidade, estoque_anterior, estoque_novo, motivo, observacao)
SELECT p.id, 'SAIDA', 5, 5, 0, 'Venda / Requisicao Interna', 'Equipagem da sala de projetos'
FROM produtos p
WHERE p.codigo_sku = 'HW-003'
  AND (SELECT COUNT(*) FROM movimentacoes_estoque) < 4;
