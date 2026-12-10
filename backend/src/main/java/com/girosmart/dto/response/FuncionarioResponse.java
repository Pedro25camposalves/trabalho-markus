package com.girosmart.dto.response;

import com.girosmart.domain.Funcionario;
import com.girosmart.domain.Gerente;

public record FuncionarioResponse(
        Long id,
        String nome,
        String login,
        String role,
        String nivelAcesso,
        boolean ativo
) {
    public static FuncionarioResponse from(Funcionario f) {
        String nivel = (f instanceof Gerente g) ? g.getNivelAcesso() : null;
        return new FuncionarioResponse(f.getId(), f.getNome(), f.getLogin(), f.getRole(), nivel, f.isAtivo());
    }
}
