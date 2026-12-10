package com.girosmart.domain;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDate;
import java.time.LocalDateTime;

/**
 * Relatório gerencial gerado pelo Gerente.
 * Tipos: VENDAS, ESTOQUE, VENCIMENTO.
 */
@Entity
@Table(name = "relatorios")
@Getter
@Setter
@NoArgsConstructor
public class Relatorio {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 50)
    private String tipo;

    @Column(name = "data_geracao", nullable = false)
    private LocalDateTime dataGeracao = LocalDateTime.now();

    @Column(name = "periodo_inicio", nullable = false)
    private LocalDate periodoInicio;

    @Column(name = "periodo_fim", nullable = false)
    private LocalDate periodoFim;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "gerado_por")
    private Funcionario geradoPor;

    public Relatorio(String tipo, LocalDate periodoInicio, LocalDate periodoFim, Funcionario geradoPor) {
        this.tipo = tipo;
        this.periodoInicio = periodoInicio;
        this.periodoFim = periodoFim;
        this.geradoPor = geradoPor;
    }

    /** Exporta o relatório como PDF usando OpenPDF (delegado ao RelatorioService). */
    public byte[] exportarPDF() {
        throw new UnsupportedOperationException("Implementado em RelatorioService.");
    }
}
