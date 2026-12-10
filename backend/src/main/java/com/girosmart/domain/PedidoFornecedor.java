package com.girosmart.domain;

import com.girosmart.domain.enums.StatusPedido;
import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

/**
 * Pedido de reposição de estoque direcionado a um fornecedor.
 */
@Entity
@Table(name = "pedidos_fornecedor")
@Getter
@Setter
@NoArgsConstructor
public class PedidoFornecedor {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "data_pedido", nullable = false)
    private LocalDate dataPedido = LocalDate.now();

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private StatusPedido status = StatusPedido.ABERTO;

    @Column(columnDefinition = "TEXT")
    private String observacao;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "fornecedor_id", nullable = false)
    private Fornecedor fornecedor;

    @ManyToMany
    @JoinTable(
        name = "pedido_produto",
        joinColumns = @JoinColumn(name = "pedido_id"),
        inverseJoinColumns = @JoinColumn(name = "produto_id")
    )
    private List<Produto> produtos = new ArrayList<>();

    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt = LocalDateTime.now();

    public PedidoFornecedor(Fornecedor fornecedor, String observacao) {
        this.fornecedor = fornecedor;
        this.observacao = observacao;
    }

    public void registrar() {
        this.status = StatusPedido.ABERTO;
    }

    public void enviarSolicitacao() {
        if (this.status != StatusPedido.ABERTO) {
            throw new IllegalStateException("Apenas pedidos com status ABERTO podem ser enviados.");
        }
        this.status = StatusPedido.ENVIADO;
    }

    public void confirmarRecebimento() {
        if (this.status != StatusPedido.ENVIADO) {
            throw new IllegalStateException("Apenas pedidos ENVIADOS podem ser confirmados.");
        }
        this.status = StatusPedido.RECEBIDO;
    }

    public void cancelar() {
        if (this.status == StatusPedido.RECEBIDO) {
            throw new IllegalStateException("Pedido já recebido não pode ser cancelado.");
        }
        this.status = StatusPedido.CANCELADO;
    }
}
