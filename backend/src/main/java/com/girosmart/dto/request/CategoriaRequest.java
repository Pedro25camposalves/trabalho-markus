package com.girosmart.dto.request;

import jakarta.validation.constraints.NotBlank;

public record CategoriaRequest(
        @NotBlank(message = "Nome da categoria é obrigatório") String nome
) {}
