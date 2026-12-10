package com.girosmart.domain;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.temporal.ChronoUnit;

/**
 * Representa o lote de um produto — controla quantidade em estoque e data de validade.
 * Associação 1:1 com Produto conforme orientação docente.
 */
@Entity
@Table(name = "lotes")
@Getter
@Setter
@NoArgsConstructor
public class Lote {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "produto_id", nullable = false, unique = true)
    private Produto produto;

    @Column(nullable = false)
    private int quantidade = 0;

    @Column(name = "data_validade")
    private LocalDate dataValidade;

    @Column(name = "data_entrada", nullable = false)
    private LocalDate dataEntrada = LocalDate.now();

    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt = LocalDateTime.now();

    public Lote(Produto produto, int quantidade, LocalDate dataValidade) {
        this.produto = produto;
        this.quantidade = quantidade;
        this.dataValidade = dataValidade;
        this.dataEntrada = LocalDate.now();
    }

    /** Registra o lote com validação de dados. */
    public void registrar() {
        if (this.quantidade < 0) {
            throw new IllegalArgumentException("Quantidade do lote não pode ser negativa.");
        }
    }

    /**
     * RN01 — Deduz a quantidade vendida do saldo disponível.
     * Lança exceção se quantidade <= 0 ou saldo insuficiente.
     * Executado SOMENTE após confirmarPagamento() == true e Venda.registrar().
     *
     * @param quantidade unidades a deduzir
     */
    public void baixarEstoque(int quantidade) {
        if (quantidade <= 0) {
            throw new IllegalArgumentException("Quantidade a baixar deve ser maior que zero.");
        }
        if (this.quantidade < quantidade) {
            throw new com.girosmart.exception.EstoqueInsuficienteException(
                    "Estoque insuficiente para o produto: " + produto.getNome() +
                    ". Disponível: " + this.quantidade + ", solicitado: " + quantidade);
        }
        this.quantidade -= quantidade;
    }

    /**
     * RN04 — Verifica se o lote está dentro da janela de vencimento preventivo.
     * dataValidade == null → produto não perecível → retorna false.
     * diasRestantes < 0  → lote já vencido → retorna true para destaque imediato.
     *
     * @param dias janela em dias (padrão GiroSmart: 5)
     * @return true se próximo do vencimento ou já vencido
     */
    public boolean estaProximoVencimento(int dias) {
        if (dias <= 0) {
            throw new IllegalArgumentException("Parâmetro dias deve ser maior que zero.");
        }
        if (this.dataValidade == null) {
            return false; // produto não perecível
        }
        long diasRestantes = ChronoUnit.DAYS.between(LocalDate.now(), this.dataValidade);
        return diasRestantes <= dias;
    }
}
