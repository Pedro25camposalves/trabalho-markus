package com.girosmart.domain;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

/**
 * Representa um cliente do sistema.
 * O cliente "Consumidor não identificado" é o padrão para vendas sem identificação.
 */
@Entity
@Table(name = "clientes")
@Getter
@Setter
@NoArgsConstructor
public class Cliente {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 150)
    private String nome;

    @Column(unique = true, length = 14)
    private String cpf;

    @Column(length = 20)
    private String telefone;

    @Column(nullable = false)
    private boolean ativo = true;

    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt = LocalDateTime.now();

    @OneToMany(mappedBy = "cliente", fetch = FetchType.LAZY)
    private List<Venda> vendas = new ArrayList<>();

    public Cliente(String nome, String cpf, String telefone) {
        this.nome = nome;
        this.cpf = cpf;
        this.telefone = telefone;
    }

    /** Retorna o histórico de compras do cliente. */
    public List<Venda> buscarHistoricoCompras() {
        return this.vendas;
    }

    /** Retorna ou cria o cliente padrão "Consumidor não identificado". */
    public static Cliente obterClientePadrao(String nome) {
        Cliente c = new Cliente();
        c.setNome(nome);
        return c;
    }

    /** Realiza o cadastro do cliente (validações de negócio). */
    public void cadastrar() {
        if (this.nome == null || this.nome.isBlank()) {
            throw new IllegalArgumentException("Nome do cliente é obrigatório.");
        }
    }
}
