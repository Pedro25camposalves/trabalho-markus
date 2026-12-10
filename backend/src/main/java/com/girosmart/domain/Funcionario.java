package com.girosmart.domain;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

/**
 * Classe base da hierarquia de usuários do GiroSmart.
 * Encapsula identidade, credenciais e operações comuns.
 * Mapeada com SINGLE_TABLE — Gerente usa dtype='GERENTE'.
 */
@Entity
@Table(name = "funcionarios")
@Inheritance(strategy = InheritanceType.SINGLE_TABLE)
@DiscriminatorColumn(name = "dtype", discriminatorType = DiscriminatorType.STRING)
@DiscriminatorValue("FUNCIONARIO")
@Getter
@Setter
@NoArgsConstructor
public class Funcionario {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 150)
    private String nome;

    @Column(nullable = false, unique = true, length = 100)
    private String login;

    @Column(nullable = false, length = 255)
    private String senha;

    @Column(nullable = false)
    private boolean ativo = true;

    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt = LocalDateTime.now();

    @OneToMany(mappedBy = "funcionario", fetch = FetchType.LAZY)
    private List<Venda> vendas = new ArrayList<>();

    public Funcionario(String nome, String login, String senha) {
        this.nome = nome;
        this.login = login;
        this.senha = senha;
    }

    /** Autentica verificando se login corresponde ao objeto carregado. */
    public boolean autenticar(String loginInformado) {
        return this.login.equals(loginInformado) && this.ativo;
    }

    /** Registra uma venda associando-a a este funcionário. */
    public void registrarVenda(Venda venda) {
        venda.setFuncionario(this);
        this.vendas.add(venda);
    }

    /** Cadastra um cliente (operação de negócio — persistência via serviço). */
    public void cadastrarCliente(Cliente cliente) {
        // delegado ao ClienteService
    }

    /** Lista produtos disponíveis no estoque. */
    public List<Produto> consultarEstoque(List<Produto> produtos) {
        return produtos;
    }

    public String getRole() {
        return "FUNCIONARIO";
    }
}
