package com.girosmart.dto.response;

import com.girosmart.domain.Venda;
import com.girosmart.domain.enums.FormaPagamento;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

public record VendaResponse(
        Long id,
        LocalDateTime dataHora,
        BigDecimal valorTotal,
        BigDecimal valorParcela,
        FormaPagamento formaPagamento,
        int parcelas,
        Long funcionarioId,
        String funcionarioNome,
        Long clienteId,
        String clienteNome,
        String status,
        List<ItemVendaResponse> itens,
        List<String> alertas  // alertas pós-venda (estoque baixo, vencimento próximo)
) {
    public static VendaResponse from(Venda v, List<String> alertas) {
        BigDecimal parcela = v.getParcelas() > 1 ? v.calcularValorParcela() : v.getValorTotal();
        return new VendaResponse(
                v.getId(),
                v.getDataHora(),
                v.getValorTotal(),
                parcela,
                v.getFormaPagamento(),
                v.getParcelas(),
                v.getFuncionario().getId(),
                v.getFuncionario().getNome(),
                v.getCliente().getId(),
                v.getCliente().getNome(),
                v.getStatus(),
                v.getItens().stream().map(ItemVendaResponse::from).toList(),
                alertas
        );
    }
}
