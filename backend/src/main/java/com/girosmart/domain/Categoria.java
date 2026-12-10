package com.girosmart.domain;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

/**
 * Classificação de produtos por categoria (ex: Tintas, Construção, Químicos).
 */
@Entity
@Table(name = "categorias")
@Getter
@Setter
@NoArgsConstructor
public class Categoria {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true, length = 100)
    private String nome;

    public Categoria(String nome) {
        this.nome = nome;
    }

    /** Realiza o cadastro da categoria com validações. */
    public void cadastrar() {
        if (this.nome == null || this.nome.isBlank()) {
            throw new IllegalArgumentException("Nome da categoria é obrigatório.");
        }
    }
}
