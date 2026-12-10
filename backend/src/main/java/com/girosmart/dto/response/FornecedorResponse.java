package com.girosmart.dto.response;

import com.girosmart.domain.Fornecedor;

public record FornecedorResponse(Long id, String nome, String cnpj, String telefone, String email, boolean ativo) {
    public static FornecedorResponse from(Fornecedor f) {
        return new FornecedorResponse(f.getId(), f.getNome(), f.getCnpj(), f.getTelefone(), f.getEmail(), f.isAtivo());
    }
}
