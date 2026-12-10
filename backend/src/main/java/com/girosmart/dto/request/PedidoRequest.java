package com.girosmart.dto.request;

import jakarta.validation.constraints.NotNull;

import java.util.List;

public record PedidoRequest(
        @NotNull(message = "Fornecedor é obrigatório") Long fornecedorId,
        @NotNull(message = "Produtos são obrigatórios") List<Long> produtoIds,
        String observacao
) {}
