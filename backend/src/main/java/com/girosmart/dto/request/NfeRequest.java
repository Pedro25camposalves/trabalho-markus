package com.girosmart.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

import java.time.LocalDate;

public record NfeRequest(
        @NotBlank(message = "Número da NF é obrigatório") String numero,
        @NotBlank(message = "Chave de acesso é obrigatória") String chaveAcesso,
        @NotNull(message = "Data de emissão é obrigatória") LocalDate dataEmissao,
        @NotNull(message = "Fornecedor é obrigatório") Long fornecedorId,
        Long produtoId,
        int quantidade,
        java.time.LocalDate dataValidade
) {}
