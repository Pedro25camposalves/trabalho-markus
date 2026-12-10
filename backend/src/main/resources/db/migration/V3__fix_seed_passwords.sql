-- Os hashes inseridos na V2 não correspondem às senhas documentadas.
-- gerente / gerente123
-- funcionario / func123

UPDATE funcionarios
SET senha = '$2b$10$EMN54DTKLC4bYsaB/MQHW.myZQHis8evrnKYYUk6Zp8xow7zhQpkS'
WHERE login = 'gerente';

UPDATE funcionarios
SET senha = '$2b$10$RBDGfglKUslW0/KafIh3JeDo/zjbGYIz0qggkr6X/fsGXpaGcr0VW'
WHERE login = 'funcionario';
