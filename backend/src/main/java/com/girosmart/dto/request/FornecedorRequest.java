package com.girosmart.dto.request;

import jakarta.validation.constraints.NotBlank;

public record FornecedorRequest(
        @NotBlank(message = "Nome é obrigatório") String nome,
        String cnpj,
        String telefone,
        String email
) {}
