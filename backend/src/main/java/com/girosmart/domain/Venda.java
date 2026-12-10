package com.girosmart.domain;

import com.girosmart.domain.enums.FormaPagamento;
import com.girosmart.exception.PagamentoInvalidoException;
import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

/**
 * Venda realizada no balcão.
 * Composição com ItemVenda (cascade ALL + orphanRemoval).
 * Associada a um Funcionario e a um Cliente (0..* : 1).
 */
@Entity
@Table(name = "vendas")
@Getter
@Setter
@NoArgsConstructor
public class Venda {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "data_hora", nullable = false)
    private LocalDateTime dataHora = LocalDateTime.now();

    @Column(name = "valor_total", nullable = false, precision = 10, scale = 2)
    private BigDecimal valorTotal = BigDecimal.ZERO;

    @Enumerated(EnumType.STRING)
    @Column(name = "forma_pagamento", nullable = false, length = 30)
    private FormaPagamento formaPagamento;

    @Column(nullable = false)
    private int parcelas = 1;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "funcionario_id", nullable = false)
    private Funcionario funcionario;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "cliente_id", nullable = false)
    private Cliente cliente;

    @Column(nullable = false, length = 20)
    private String status = "CONCLUIDA";

    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt = LocalDateTime.now();

    @OneToMany(mappedBy = "venda", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<ItemVenda> itens = new ArrayList<>();

    public Venda(Funcionario funcionario, Cliente cliente) {
        this.funcionario = funcionario;
        this.cliente = cliente;
    }

    /** Adiciona um item à venda. */
    public void adicionarItem(ItemVenda item) {
        item.setVenda(this);
        this.itens.add(item);
    }

    /**
     * Calcula e atualiza o valorTotal somando os subtotais de todos os itens.
     * Pré-condição: venda com ao menos 1 ItemVenda válido.
     *
     * @return total calculado
     */
    public BigDecimal calcularValorTotal() {
        if (itens.isEmpty()) {
            throw new IllegalStateException("Venda deve conter ao menos um item para calcular o total.");
        }
        BigDecimal total = itens.stream()
                .map(ItemVenda::calcularSubtotal)
                .reduce(BigDecimal.ZERO, BigDecimal::add);
        this.valorTotal = total;
        return total;
    }

    /**
     * Calcula o valor de cada parcela (opt: só para CARTAO_CREDITO com parcelas > 1).
     *
     * @return valor por parcela
     */
    public BigDecimal calcularValorParcela() {
        if (parcelas <= 0) {
            throw new IllegalArgumentException("Número de parcelas deve ser maior que zero.");
        }
        return valorTotal.divide(BigDecimal.valueOf(parcelas), 2, RoundingMode.HALF_UP);
    }

    /**
     * UC04 «include» — Valida os dados de pagamento e confirma o recebimento.
     * Usa o Strategy PagamentoValidator (delegado ao VendaService).
     * Retorna true se aprovado; false se recusado.
     *
     * @param formaPagamento forma escolhida
     * @param parcelas       número de parcelas (1 para à vista)
     * @return pagamentoAprovado
     */
    public boolean confirmarPagamento(FormaPagamento formaPagamento, int parcelas) {
        if (formaPagamento == null) {
            throw new PagamentoInvalidoException("Forma de pagamento é obrigatória.");
        }
        if (parcelas < 1) {
            throw new PagamentoInvalidoException("Número de parcelas deve ser >= 1.");
        }
        if (formaPagamento != FormaPagamento.CARTAO_CREDITO && parcelas > 1) {
            throw new PagamentoInvalidoException("Parcelamento disponível apenas para Cartão de Crédito.");
        }
        this.formaPagamento = formaPagamento;
        this.parcelas = parcelas;
        return true;
    }

    /**
     * Registra a venda no sistema (persiste o estado final).
     * Deve ser chamado apenas após confirmarPagamento() == true.
     */
    public void registrar() {
        if (itens.isEmpty()) {
            throw new IllegalStateException("Não é possível registrar venda sem itens.");
        }
        if (valorTotal.compareTo(BigDecimal.ZERO) <= 0) {
            throw new IllegalStateException("Valor total da venda deve ser maior que zero.");
        }
        this.status = "CONCLUIDA";
    }
}
