package com.girosmart.domain;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

/**
 * Especialização de Funcionario com privilégios de gestão.
 * Herda todos os atributos e métodos de Funcionario.
 * Adiciona nivelAcesso e operações restritas ao gerente.
 */
@Entity
@DiscriminatorValue("GERENTE")
@Getter
@Setter
@NoArgsConstructor
public class Gerente extends Funcionario {

    @Column(name = "nivel_acesso", length = 50)
    private String nivelAcesso;

    public Gerente(String nome, String login, String senha, String nivelAcesso) {
        super(nome, login, senha);
        this.nivelAcesso = nivelAcesso;
    }

    /** Cadastra um produto no sistema. */
    public void cadastrarProduto(Produto produto) {
        // delegado ao ProdutoService
    }

    /** Altera dados de um produto existente. */
    public void alterarProduto(Produto produto) {
        // delegado ao ProdutoService
    }

    /** Cadastra um fornecedor. */
    public void cadastrarFornecedor(Fornecedor fornecedor) {
        // delegado ao FornecedorService
    }

    /** Altera dados de um fornecedor. */
    public void alterarFornecedor(Fornecedor fornecedor) {
        // delegado ao FornecedorService
    }

    /** Cadastra um novo funcionário. */
    public void cadastrarFuncionario(Funcionario funcionario) {
        // delegado ao FuncionarioService
    }

    /** Altera dados de um funcionário. */
    public void alterarFuncionario(Funcionario funcionario) {
        // delegado ao FuncionarioService
    }

    /** Altera o nível de acesso de um funcionário. */
    public void alterarAcesso(Funcionario funcionario, String nivel) {
        funcionario.setAtivo(!"BLOQUEADO".equals(nivel));
    }

    /** Dá baixa em uma nota fiscal de entrada validada. */
    public void darBaixaNF(NotaFiscalEntrada nf) {
        nf.registrarBaixa();
    }

    /** Efetua um pedido a fornecedor. */
    public void efetuarPedido(PedidoFornecedor pedido) {
        pedido.registrar();
    }

    /** Gera um relatório gerencial. */
    public Relatorio gerarRelatorio(Relatorio relatorio) {
        return relatorio;
    }

    @Override
    public String getRole() {
        return "GERENTE";
    }
}
