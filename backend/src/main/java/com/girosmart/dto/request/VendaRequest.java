package com.girosmart.dto.request;

import com.girosmart.domain.enums.FormaPagamento;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;

import java.util.List;

public record VendaRequest(
        Long clienteId,  // null = usar cliente padrão
        @NotEmpty(message = "A venda deve conter ao menos um item") @Valid List<ItemVendaRequest> itens,
        @NotNull(message = "Forma de pagamento é obrigatória") FormaPagamento formaPagamento,
        @Min(value = 1, message = "Número de parcelas deve ser >= 1") int parcelas
) {}
