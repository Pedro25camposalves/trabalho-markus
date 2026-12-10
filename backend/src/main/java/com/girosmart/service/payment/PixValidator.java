package com.girosmart.service.payment;

import com.girosmart.domain.enums.FormaPagamento;
import com.girosmart.exception.PagamentoInvalidoException;

/** Estratégia de validação para pagamento via PIX. Exige parcelas == 1. */
public class PixValidator implements PagamentoValidator {

    @Override
    public void validar(int parcelas, double valorTotal) {
        if (parcelas != 1) {
            throw new PagamentoInvalidoException("Pagamento via PIX deve ser à vista (parcelas = 1).");
        }
        if (valorTotal <= 0) {
            throw new PagamentoInvalidoException("Valor total inválido para PIX.");
        }
    }

    @Override
    public FormaPagamento getFormaPagamento() {
        return FormaPagamento.PIX;
    }
}
