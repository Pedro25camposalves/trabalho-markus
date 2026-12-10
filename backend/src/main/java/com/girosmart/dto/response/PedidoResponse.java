package com.girosmart.dto.response;

import com.girosmart.domain.PedidoFornecedor;
import com.girosmart.domain.enums.StatusPedido;

import java.time.LocalDate;
import java.util.List;

public record PedidoResponse(
        Long id, LocalDate dataPedido, StatusPedido status,
        String observacao, Long fornecedorId, String fornecedorNome,
        List<String> produtos
) {
    public static PedidoResponse from(PedidoFornecedor p) {
        return new PedidoResponse(
                p.getId(), p.getDataPedido(), p.getStatus(), p.getObservacao(),
                p.getFornecedor().getId(), p.getFornecedor().getNome(),
                p.getProdutos().stream().map(pr -> pr.getId() + " - " + pr.getNome()).toList()
        );
    }
}
