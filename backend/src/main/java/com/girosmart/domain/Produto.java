package com.girosmart.domain;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.math.BigDecimal;
import java.time.LocalDateTime;

/**
 * Produto comercializado pelo microempresário.
 * Vincula-se 1:1 a um Lote (dataValidade fica exclusivamente em Lote).
 * Classificado em uma Categoria (ManyToOne).
 */
@Entity
@Table(name = "produtos")
@Getter
@Setter
@NoArgsConstructor
public class Produto {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 150)
    private String nome;

    @Column(columnDefinition = "TEXT")
    private String descricao;

    @Column(name = "preco_venda", nullable = false, precision = 10, scale = 2)
    private BigDecimal precoVenda;

    @Column(name = "estoque_minimo", nullable = false)
    private int estoqueMinimo = 0;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "categoria_id", nullable = false)
    private Categoria categoria;

    @OneToOne(mappedBy = "produto", cascade = CascadeType.ALL, fetch = FetchType.LAZY)
    private Lote lote;

    @Column(nullable = false)
    private boolean ativo = true;

    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt = LocalDateTime.now();

    public Produto(String nome, String descricao, BigDecimal precoVenda, int estoqueMinimo, Categoria categoria) {
        this.nome = nome;
        this.descricao = descricao;
        this.precoVenda = precoVenda;
        this.estoqueMinimo = estoqueMinimo;
        this.categoria = categoria;
    }

    /**
     * Retorna a quantidade atual em estoque consultando o Lote vinculado.
     * Retorna 0 se não houver lote associado.
     */
    public int estoqueAtual() {
        return lote != null ? lote.getQuantidade() : 0;
    }

    /**
     * RN02 — Verifica se o estoque atingiu ou ficou abaixo do mínimo configurado.
     * Executado após Lote.baixarEstoque() para disparar alerta preventivo.
     *
     * @return true se estoqueAtual() <= estoqueMinimo
     */
    public boolean estoqueBaixo() {
        if (this.lote == null || this.estoqueMinimo < 0) {
            throw new IllegalStateException("Produto sem lote associado ou estoqueMinimo inválido: " + this.nome);
        }
        return estoqueAtual() <= this.estoqueMinimo;
    }
}
