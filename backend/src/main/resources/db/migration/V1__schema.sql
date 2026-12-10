-- ============================================================
-- GiroSmart — Schema DDL (Flyway V1)
-- Hierarquia Funcionario/Gerente: SINGLE_TABLE com dtype
-- ============================================================

-- Funcionarios (Funcionario + Gerente via SINGLE_TABLE)
CREATE TABLE funcionarios (
    id          BIGSERIAL PRIMARY KEY,
    dtype       VARCHAR(20) NOT NULL DEFAULT 'FUNCIONARIO',
    nome        VARCHAR(150) NOT NULL,
    login       VARCHAR(100) NOT NULL UNIQUE,
    senha       VARCHAR(255) NOT NULL,
    nivel_acesso VARCHAR(50),
    ativo       BOOLEAN NOT NULL DEFAULT TRUE,
    created_at  TIMESTAMP NOT NULL DEFAULT NOW()
);

-- Clientes
CREATE TABLE clientes (
    id        BIGSERIAL PRIMARY KEY,
    nome      VARCHAR(150) NOT NULL,
    cpf       VARCHAR(14) UNIQUE,
    telefone  VARCHAR(20),
    ativo     BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMP NOT NULL DEFAULT NOW()
);

-- Categorias
CREATE TABLE categorias (
    id   BIGSERIAL PRIMARY KEY,
    nome VARCHAR(100) NOT NULL UNIQUE
);

-- Produtos
CREATE TABLE produtos (
    id             BIGSERIAL PRIMARY KEY,
    nome           VARCHAR(150) NOT NULL,
    descricao      TEXT,
    preco_venda    NUMERIC(10,2) NOT NULL,
    estoque_minimo INT NOT NULL DEFAULT 0,
    categoria_id   BIGINT NOT NULL REFERENCES categorias(id),
    ativo          BOOLEAN NOT NULL DEFAULT TRUE,
    created_at     TIMESTAMP NOT NULL DEFAULT NOW()
);

-- Lotes (1:1 com Produto)
CREATE TABLE lotes (
    id           BIGSERIAL PRIMARY KEY,
    produto_id   BIGINT NOT NULL UNIQUE REFERENCES produtos(id),
    quantidade   INT NOT NULL DEFAULT 0,
    data_validade DATE,
    data_entrada  DATE NOT NULL DEFAULT CURRENT_DATE,
    created_at    TIMESTAMP NOT NULL DEFAULT NOW()
);

-- Vendas
CREATE TABLE vendas (
    id               BIGSERIAL PRIMARY KEY,
    data_hora        TIMESTAMP NOT NULL DEFAULT NOW(),
    valor_total      NUMERIC(10,2) NOT NULL DEFAULT 0,
    forma_pagamento  VARCHAR(30) NOT NULL,
    parcelas         INT NOT NULL DEFAULT 1,
    funcionario_id   BIGINT NOT NULL REFERENCES funcionarios(id),
    cliente_id       BIGINT NOT NULL REFERENCES clientes(id),
    status           VARCHAR(20) NOT NULL DEFAULT 'CONCLUIDA',
    created_at       TIMESTAMP NOT NULL DEFAULT NOW()
);

-- Itens de Venda
CREATE TABLE itens_venda (
    id              BIGSERIAL PRIMARY KEY,
    venda_id        BIGINT NOT NULL REFERENCES vendas(id) ON DELETE CASCADE,
    produto_id      BIGINT NOT NULL REFERENCES produtos(id),
    quantidade      INT NOT NULL,
    preco_unitario  NUMERIC(10,2) NOT NULL
);

-- Fornecedores
CREATE TABLE fornecedores (
    id        BIGSERIAL PRIMARY KEY,
    nome      VARCHAR(150) NOT NULL,
    cnpj      VARCHAR(18) UNIQUE,
    telefone  VARCHAR(20),
    email     VARCHAR(150),
    ativo     BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMP NOT NULL DEFAULT NOW()
);

-- Notas Fiscais de Entrada
CREATE TABLE notas_fiscais_entrada (
    id                     BIGSERIAL PRIMARY KEY,
    numero                 VARCHAR(50) NOT NULL,
    chave_acesso           VARCHAR(50) UNIQUE,
    data_emissao           DATE NOT NULL,
    status_validacao_sefaz BOOLEAN NOT NULL DEFAULT FALSE,
    fornecedor_id          BIGINT NOT NULL REFERENCES fornecedores(id),
    created_at             TIMESTAMP NOT NULL DEFAULT NOW()
);

-- Pedidos a Fornecedor
CREATE TABLE pedidos_fornecedor (
    id            BIGSERIAL PRIMARY KEY,
    data_pedido   DATE NOT NULL DEFAULT CURRENT_DATE,
    status        VARCHAR(20) NOT NULL DEFAULT 'ABERTO',
    observacao    TEXT,
    fornecedor_id BIGINT NOT NULL REFERENCES fornecedores(id),
    created_at    TIMESTAMP NOT NULL DEFAULT NOW()
);

-- Relacionamento N:M Pedido <-> Produto
CREATE TABLE pedido_produto (
    pedido_id  BIGINT NOT NULL REFERENCES pedidos_fornecedor(id) ON DELETE CASCADE,
    produto_id BIGINT NOT NULL REFERENCES produtos(id),
    PRIMARY KEY (pedido_id, produto_id)
);

-- Relatórios
CREATE TABLE relatorios (
    id             BIGSERIAL PRIMARY KEY,
    tipo           VARCHAR(50) NOT NULL,
    data_geracao   TIMESTAMP NOT NULL DEFAULT NOW(),
    periodo_inicio DATE NOT NULL,
    periodo_fim    DATE NOT NULL,
    gerado_por     BIGINT REFERENCES funcionarios(id),
    created_at     TIMESTAMP NOT NULL DEFAULT NOW()
);

-- Índices úteis
CREATE INDEX idx_vendas_data_hora    ON vendas(data_hora);
CREATE INDEX idx_vendas_funcionario  ON vendas(funcionario_id);
CREATE INDEX idx_vendas_cliente      ON vendas(cliente_id);
CREATE INDEX idx_lotes_produto       ON lotes(produto_id);
CREATE INDEX idx_itens_venda_venda   ON itens_venda(venda_id);
CREATE INDEX idx_itens_venda_produto ON itens_venda(produto_id);
