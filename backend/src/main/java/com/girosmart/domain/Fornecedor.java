package com.girosmart.domain;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDateTime;

/**
 * Fornecedor de produtos para o microempresário.
 */
@Entity
@Table(name = "fornecedores")
@Getter
@Setter
@NoArgsConstructor
public class Fornecedor {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 150)
    private String nome;

    @Column(unique = true, length = 18)
    private String cnpj;

    @Column(length = 20)
    private String telefone;

    @Column(length = 150)
    private String email;

    @Column(nullable = false)
    private boolean ativo = true;

    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt = LocalDateTime.now();

    public Fornecedor(String nome, String cnpj, String telefone, String email) {
        this.nome = nome;
        this.cnpj = cnpj;
        this.telefone = telefone;
        this.email = email;
    }

    public void cadastrar() {
        if (nome == null || nome.isBlank()) {
            throw new IllegalArgumentException("Nome do fornecedor é obrigatório.");
        }
    }

    public void alterar(String nome, String cnpj, String telefone, String email) {
        if (nome != null && !nome.isBlank()) this.nome = nome;
        if (cnpj != null) this.cnpj = cnpj;
        if (telefone != null) this.telefone = telefone;
        if (email != null) this.email = email;
    }
}
