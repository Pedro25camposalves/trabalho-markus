package com.girosmart.dto.response;

import com.girosmart.domain.NotaFiscalEntrada;

import java.time.LocalDate;

public record NfeResponse(
        Long id, String numero, String chaveAcesso,
        LocalDate dataEmissao, boolean statusValidacaoSefaz,
        Long fornecedorId, String fornecedorNome
) {
    public static NfeResponse from(NotaFiscalEntrada n) {
        return new NfeResponse(
                n.getId(), n.getNumero(), n.getChaveAcesso(),
                n.getDataEmissao(), n.isStatusValidacaoSefaz(),
                n.getFornecedor().getId(), n.getFornecedor().getNome()
        );
    }
}
