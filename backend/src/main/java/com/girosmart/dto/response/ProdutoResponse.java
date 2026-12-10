package com.girosmart.dto.response;

import com.girosmart.domain.Produto;

import java.math.BigDecimal;

public record ProdutoResponse(
        Long id,
        String nome,
        String descricao,
        BigDecimal precoVenda,
        int estoqueMinimo,
        int estoqueAtual,
        Long categoriaId,
        String categoriaNome,
        boolean ativo
) {
    public static ProdutoResponse from(Produto p) {
        return new ProdutoResponse(
                p.getId(), p.getNome(), p.getDescricao(), p.getPrecoVenda(),
                p.getEstoqueMinimo(), p.estoqueAtual(),
                p.getCategoria() != null ? p.getCategoria().getId() : null,
                p.getCategoria() != null ? p.getCategoria().getNome() : null,
                p.isAtivo()
        );
    }
}
