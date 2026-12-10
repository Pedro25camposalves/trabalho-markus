package com.girosmart.dto.request;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;

public record ItemVendaRequest(
        @NotNull(message = "Produto é obrigatório") Long produtoId,
        @Min(value = 1, message = "Quantidade deve ser maior que zero") int quantidade
) {}
