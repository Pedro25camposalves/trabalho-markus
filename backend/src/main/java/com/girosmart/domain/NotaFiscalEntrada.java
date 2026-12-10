package com.girosmart.domain;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

/**
 * Nota Fiscal de Entrada (NF-e) validada pela SEFAZ.
 * Composição com Lote: cada NF validada gera um ou mais lotes.
 */
@Entity
@Table(name = "notas_fiscais_entrada")
@Getter
@Setter
@NoArgsConstructor
public class NotaFiscalEntrada {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 50)
    private String numero;

    @Column(name = "chave_acesso", unique = true, length = 50)
    private String chaveAcesso;

    @Column(name = "data_emissao", nullable = false)
    private LocalDate dataEmissao;

    @Column(name = "status_validacao_sefaz", nullable = false)
    private boolean statusValidacaoSefaz = false;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "fornecedor_id", nullable = false)
    private Fornecedor fornecedor;

    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt = LocalDateTime.now();

    /**
     * Simula validação com a SEFAZ — retorna true se chaveAcesso tiver 44 caracteres.
     * (Mock: em produção chamaria API externa da Receita Federal.)
     */
    public boolean validarSefaz() {
        this.statusValidacaoSefaz = chaveAcesso != null && chaveAcesso.length() == 44;
        return this.statusValidacaoSefaz;
    }

    /** Registra a baixa da NF após validação SEFAZ. */
    public void registrarBaixa() {
        if (!statusValidacaoSefaz) {
            throw new IllegalStateException("Nota Fiscal deve ser validada na SEFAZ antes de dar baixa.");
        }
    }
}
