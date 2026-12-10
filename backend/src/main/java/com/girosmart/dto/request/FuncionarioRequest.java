package com.girosmart.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record FuncionarioRequest(
        @NotBlank(message = "Nome é obrigatório") String nome,
        @NotBlank(message = "Login é obrigatório") String login,
        @NotBlank(message = "Senha é obrigatória") @Size(min = 6, message = "Senha deve ter ao menos 6 caracteres") String senha,
        String dtype,       // "FUNCIONARIO" ou "GERENTE"
        String nivelAcesso
) {}
