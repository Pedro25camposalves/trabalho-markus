package com.girosmart.service;

import com.girosmart.domain.Funcionario;
import com.girosmart.domain.Relatorio;
import com.girosmart.domain.Venda;
import com.girosmart.dto.response.DashboardResponse;
import com.girosmart.exception.RecursoNaoEncontradoException;
import com.girosmart.repository.*;
import com.lowagie.text.*;
import com.lowagie.text.Font;
import com.lowagie.text.pdf.PdfWriter;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.awt.*;
import java.io.ByteArrayOutputStream;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.List;

@Service
@RequiredArgsConstructor
public class RelatorioService {

    private final VendaRepository vendaRepository;
    private final ProdutoRepository produtoRepository;
    private final LoteRepository loteRepository;
    private final FuncionarioRepository funcionarioRepository;
    private final RelatorioRepository relatorioRepository;

    @Transactional(readOnly = true)
    public DashboardResponse getDashboard() {
        LocalDateTime inicioDia = LocalDate.now().atStartOfDay();
        long vendasHoje = vendaRepository.countVendasDesde(inicioDia);
        BigDecimal totalHoje = vendaRepository.sumValorTotalDesde(inicioDia);
        if (totalHoje == null) totalHoje = BigDecimal.ZERO;

        int estoqueBaixo = produtoRepository.findProdutosComEstoqueBaixo().size();
        int proximoVencimento = loteRepository.findLotesProximosVencimento(LocalDate.now().plusDays(5)).size();

        List<String> alertas = new ArrayList<>();
        if (estoqueBaixo > 0) alertas.add(estoqueBaixo + " produto(s) com estoque baixo");
        if (proximoVencimento > 0) alertas.add(proximoVencimento + " lote(s) próximo(s) do vencimento");

        return new DashboardResponse(vendasHoje, totalHoje, estoqueBaixo, proximoVencimento, alertas);
    }

    @Transactional
    public byte[] gerarRelatorioVendas(LocalDate inicio, LocalDate fim, String loginFuncionario) {
        Funcionario gerador = funcionarioRepository.findByLogin(loginFuncionario).orElseThrow();

        List<Venda> vendas = vendaRepository.findByPeriodo(
                inicio.atStartOfDay(), fim.atTime(23, 59, 59));

        // Salvar registro do relatório
        Relatorio relatorio = new Relatorio("VENDAS", inicio, fim, gerador);
        relatorioRepository.save(relatorio);

        return gerarPdfVendas(vendas, inicio, fim);
    }

    private byte[] gerarPdfVendas(List<Venda> vendas, LocalDate inicio, LocalDate fim) {
        try (ByteArrayOutputStream baos = new ByteArrayOutputStream()) {
            Document document = new Document(PageSize.A4);
            PdfWriter.getInstance(document, baos);
            document.open();

            Font titleFont = new Font(Font.HELVETICA, 18, Font.BOLD, Color.DARK_GRAY);
            Font headerFont = new Font(Font.HELVETICA, 11, Font.BOLD);
            Font normalFont = new Font(Font.HELVETICA, 10);
            Font smallFont = new Font(Font.HELVETICA, 9, Font.NORMAL, Color.GRAY);

            // Título
            Paragraph title = new Paragraph("GiroSmart — Relatório de Vendas", titleFont);
            title.setAlignment(Element.ALIGN_CENTER);
            document.add(title);

            DateTimeFormatter fmt = DateTimeFormatter.ofPattern("dd/MM/yyyy");
            Paragraph periodo = new Paragraph(
                    "Período: " + inicio.format(fmt) + " a " + fim.format(fmt), smallFont);
            periodo.setAlignment(Element.ALIGN_CENTER);
            document.add(periodo);
            document.add(new Paragraph(" "));

            if (vendas.isEmpty()) {
                document.add(new Paragraph("Nenhuma venda encontrada no período.", normalFont));
            } else {
                BigDecimal totalGeral = BigDecimal.ZERO;
                for (Venda v : vendas) {
                    Paragraph vendaHeader = new Paragraph(
                            "Venda #" + v.getId() + " — " +
                            v.getDataHora().format(DateTimeFormatter.ofPattern("dd/MM/yyyy HH:mm")) + " — " +
                            "Cliente: " + v.getCliente().getNome(), headerFont);
                    document.add(vendaHeader);

                    for (var item : v.getItens()) {
                        Paragraph itemLine = new Paragraph(
                                "  " + item.getProduto().getNome() +
                                " x" + item.getQuantidade() +
                                " @ R$ " + item.getPrecoUnitario() +
                                " = R$ " + item.calcularSubtotal(), normalFont);
                        document.add(itemLine);
                    }
                    Paragraph total = new Paragraph(
                            "  Total: R$ " + v.getValorTotal() +
                            " (" + v.getFormaPagamento() +
                            (v.getParcelas() > 1 ? " em " + v.getParcelas() + "x" : "") + ")", headerFont);
                    document.add(total);
                    document.add(new Paragraph(" "));
                    totalGeral = totalGeral.add(v.getValorTotal());
                }
                document.add(new Paragraph("─────────────────────────────", smallFont));
                document.add(new Paragraph("Total do período: R$ " + totalGeral, titleFont));
            }

            document.close();
            return baos.toByteArray();
        } catch (Exception e) {
            throw new RuntimeException("Erro ao gerar PDF: " + e.getMessage(), e);
        }
    }
}
