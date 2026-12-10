package com.girosmart.service.payment;

import com.girosmart.domain.enums.FormaPagamento;
import com.girosmart.exception.PagamentoInvalidoException;

/**
 * Factory do padrão Strategy de pagamento.
 * Retorna o validador adequado para cada FormaPagamento.
 */
public class PagamentoValidatorFactory {

    private PagamentoValidatorFactory() {}

    public static PagamentoValidator getValidator(FormaPagamento forma) {
        if (forma == null) {
            throw new PagamentoInvalidoException("Forma de pagamento não pode ser nula.");
        }
        return switch (forma) {
            case DINHEIRO       -> new DinheiroValidator();
            case CARTAO_CREDITO -> new CartaoCreditoValidator();
            case CARTAO_DEBITO  -> new CartaoDebitoValidator();
            case PIX            -> new PixValidator();
        };
    }
}
