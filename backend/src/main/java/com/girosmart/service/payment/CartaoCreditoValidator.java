package com.girosmart.service.payment;

import com.girosmart.domain.enums.FormaPagamento;
import com.girosmart.exception.PagamentoInvalidoException;

/** Estratégia de validação para pagamento em cartão de crédito. Permite parcelamento. */
public class CartaoCreditoValidator implements PagamentoValidator {

    private static final int MAX_PARCELAS = 12;

    @Override
    public void validar(int parcelas, double valorTotal) {
        if (parcelas < 1) {
            throw new PagamentoInvalidoException("Número de parcelas deve ser >= 1 para cartão de crédito.");
        }
        if (parcelas > MAX_PARCELAS) {
            throw new PagamentoInvalidoException("Número máximo de parcelas é " + MAX_PARCELAS + ".");
        }
        if (valorTotal <= 0) {
            throw new PagamentoInvalidoException("Valor total inválido para cartão de crédito.");
        }
    }

    @Override
    public FormaPagamento getFormaPagamento() {
        return FormaPagamento.CARTAO_CREDITO;
    }
}
