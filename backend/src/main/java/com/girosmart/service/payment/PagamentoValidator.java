package com.girosmart.service.payment;

import com.girosmart.domain.enums.FormaPagamento;

/**
 * Interface Strategy para validação de pagamento.
 * Mapeada diretamente ao método Venda.confirmarPagamento() do diagrama de sequência.
 * Cada forma de pagamento possui sua própria estratégia de validação.
 */
public interface PagamentoValidator {

    /**
     * Valida os dados da forma de pagamento escolhida.
     *
     * @param parcelas   número de parcelas informado
     * @param valorTotal valor total da venda (deve ser > 0)
     * @throws com.girosmart.exception.PagamentoInvalidoException se dados inválidos
     */
    void validar(int parcelas, double valorTotal);

    /** Retorna a forma de pagamento tratada por este validador. */
    FormaPagamento getFormaPagamento();
}
