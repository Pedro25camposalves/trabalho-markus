package com.girosmart.dto.request;

import jakarta.validation.constraints.*;

import java.math.BigDecimal;

public record ProdutoRequest(
        @NotBlank(message = "Nome é obrigatório") String nome,
        String descricao,
        @NotNull(message = "Preço de venda é obrigatório")
        @DecimalMin(value = "0.01", message = "Preço deve ser maior que zero") BigDecimal precoVenda,
        @Min(value = 0, message = "Estoque mínimo não pode ser negativo") int estoqueMinimo,
        @NotNull(message = "Categoria é obrigatória") Long categoriaId,
        int quantidadeInicial,
        java.time.LocalDate dataValidade
) {}
