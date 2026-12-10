package com.girosmart.dto.response;

import com.girosmart.domain.ItemVenda;

import java.math.BigDecimal;

public record ItemVendaResponse(
        Long id,
        Long produtoId,
        String produtoNome,
        int quantidade,
        BigDecimal precoUnitario,
        BigDecimal subtotal
) {
    public static ItemVendaResponse from(ItemVenda i) {
        return new ItemVendaResponse(
                i.getId(),
                i.getProduto().getId(),
                i.getProduto().getNome(),
                i.getQuantidade(),
                i.getPrecoUnitario(),
                i.calcularSubtotal()
        );
    }
}
