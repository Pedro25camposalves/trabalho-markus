-- ============================================================
-- GiroSmart — Seed Data (Flyway V2)
-- Senhas geradas com BCrypt (strength 10)
-- gerente  / gerente123
-- funcionario / func123
-- ============================================================

-- Categorias iniciais
INSERT INTO categorias (nome) VALUES
    ('Tintas'),
    ('Construção'),
    ('Químicos');

-- Gerente padrão
INSERT INTO funcionarios (dtype, nome, login, senha, nivel_acesso, ativo) VALUES
    ('GERENTE',
     'Markus Abreu',
     'gerente',
     '$2a$10$mFmBc/RmDl5lz5w1ViBAxuEF3JJb7JWHSz9qE6e.cRSd4W.u6MDZW',
     'TOTAL',
     TRUE);

-- Funcionário padrão
INSERT INTO funcionarios (dtype, nome, login, senha, nivel_acesso, ativo) VALUES
    ('FUNCIONARIO',
     'Carlos Silva',
     'funcionario',
     '$2a$10$oJjmLv4MBjItnPt4Gn6oDe6J5y/kUy9nnxOGn8gRs37A1xBWfh0kC',
     NULL,
     TRUE);

-- Cliente padrão ("Consumidor não identificado")
INSERT INTO clientes (nome, cpf, telefone, ativo) VALUES
    ('Consumidor não identificado', NULL, NULL, TRUE);

-- Produtos de exemplo com lotes
INSERT INTO produtos (nome, descricao, preco_venda, estoque_minimo, categoria_id) VALUES
    ('Tinta Acrílica 18L',  'Tinta acrílica premium para paredes internas e externas', 185.00, 5,  1),
    ('Massa Corrida 15kg',  'Massa corrida PVA para acabamento de paredes',             32.00,  10, 1),
    ('Cimento CP-II 50kg',  'Cimento Portland composto de alta resistência',            35.00,  20, 2),
    ('Rolo de Lã 23cm',     'Rolo de lã para pintura em paredes e tetos',               50.00,  15, 2),
    ('Solvente 1L',         'Solvente mineral para diluição de tintas e vernizes',      21.50,  30, 3);

-- Lotes iniciais (vinculados 1:1 aos produtos)
INSERT INTO lotes (produto_id, quantidade, data_validade, data_entrada) VALUES
    (1, 10,  NULL,         CURRENT_DATE),
    (2, 25,  NULL,         CURRENT_DATE),
    (3, 50,  CURRENT_DATE + INTERVAL '30 days', CURRENT_DATE),
    (4, 30,  NULL,         CURRENT_DATE),
    (5, 60,  CURRENT_DATE + INTERVAL '180 days', CURRENT_DATE);

-- Fornecedor de exemplo
INSERT INTO fornecedores (nome, cnpj, telefone, email) VALUES
    ('Tintas Brasil Ltda', '12.345.678/0001-90', '(38) 3671-1234', 'contato@tintasbrasil.com.br');
