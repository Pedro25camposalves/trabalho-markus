package com.girosmart.dto.response;

import com.girosmart.domain.Cliente;

public record ClienteResponse(Long id, String nome, String cpf, String telefone, boolean ativo) {
    public static ClienteResponse from(Cliente c) {
        return new ClienteResponse(c.getId(), c.getNome(), c.getCpf(), c.getTelefone(), c.isAtivo());
    }
}
