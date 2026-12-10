package com.girosmart.dto.response;

import com.girosmart.domain.Lote;

import java.time.LocalDate;

public record LoteResponse(
        Long id,
        Long produtoId,
        String produtoNome,
        int quantidade,
        LocalDate dataValidade,
        LocalDate dataEntrada,
        boolean estoqueBaixo,
        boolean proximoVencimento
) {
    public static LoteResponse from(Lote l) {
        boolean baixo = l.getProduto() != null && l.getProduto().estoqueBaixo();
        boolean vencimento = l.estaProximoVencimento(5);
        return new LoteResponse(
                l.getId(),
                l.getProduto() != null ? l.getProduto().getId() : null,
                l.getProduto() != null ? l.getProduto().getNome() : null,
                l.getQuantidade(),
                l.getDataValidade(),
                l.getDataEntrada(),
                baixo,
                vencimento
        );
    }
}
