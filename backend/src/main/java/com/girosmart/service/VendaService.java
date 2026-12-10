package com.girosmart.service;

import com.girosmart.domain.*;
import com.girosmart.domain.enums.FormaPagamento;
import com.girosmart.dto.request.ItemVendaRequest;
import com.girosmart.dto.request.VendaRequest;
import com.girosmart.dto.response.VendaResponse;
import com.girosmart.exception.EstoqueInsuficienteException;
import com.girosmart.exception.NegocioException;
import com.girosmart.exception.RecursoNaoEncontradoException;
import com.girosmart.repository.*;
import com.girosmart.service.payment.PagamentoValidator;
import com.girosmart.service.payment.PagamentoValidatorFactory;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.List;

/**
 * Serviço principal — implementa o fluxo completo UC03 (Registrar Venda).
 *
 * Fluxo:
 * 1. Resolver cliente (cadastrado, novo ou padrão "Consumidor não identificado")
 * 2. Loop itens: validar estoque, criar ItemVenda
 * 3. Rejeitar venda sem itens válidos
 * 4. calcularValorTotal(); opt calcularValorParcela() se CARTAO_CREDITO e parcelas > 1
 * 5. confirmarPagamento() via Strategy (PagamentoValidatorFactory)
 * 6. Se aprovado: Venda.registrar() + Lote.baixarEstoque() por item
 * 7. Checar alertas: estoqueBaixo() e estaProximoVencimento(5)
 * 8. Retornar VendaResponse com alertas
 */
@Service
@RequiredArgsConstructor
@Slf4j
public class VendaService {

    private final VendaRepository vendaRepository;
    private final ClienteRepository clienteRepository;
    private final FuncionarioRepository funcionarioRepository;
    private final ProdutoRepository produtoRepository;
    private final LoteRepository loteRepository;

    private static final String CLIENTE_PADRAO = "Consumidor não identificado";

    @Transactional
    public VendaResponse registrarVenda(VendaRequest request, String loginFuncionario) {
        // ── Passo 1: Resolver funcionário autenticado ─────────────────────────
        Funcionario funcionario = funcionarioRepository.findByLogin(loginFuncionario)
                .orElseThrow(() -> new RecursoNaoEncontradoException("Funcionário não encontrado: " + loginFuncionario));

        // ── Passo 2: Resolver cliente ──────────────────────────────────────────
        // alt [clienteId fornecido] → carregar cliente existente
        // alt [clienteId null]      → obter clientePadrao "Consumidor não identificado"
        Cliente cliente;
        if (request.clienteId() != null) {
            cliente = clienteRepository.findById(request.clienteId())
                    .orElseThrow(() -> new RecursoNaoEncontradoException("Cliente não encontrado: " + request.clienteId()));
        } else {
            cliente = clienteRepository.findByNome(CLIENTE_PADRAO)
                    .orElseThrow(() -> new RecursoNaoEncontradoException("Cliente padrão não cadastrado. Execute o seed."));
        }

        // ── Passo 3: Criar venda ──────────────────────────────────────────────
        Venda venda = new Venda(funcionario, cliente);
        funcionario.registrarVenda(venda);

        // ── Passo 4: Loop itens — validar estoque e adicionar ItemVenda ───────
        // loop [para cada produto da venda]
        List<String> itensIgnorados = new ArrayList<>();
        for (ItemVendaRequest itemReq : request.itens()) {
            Produto produto = produtoRepository.findById(itemReq.produtoId())
                    .orElseThrow(() -> new RecursoNaoEncontradoException("Produto não encontrado: " + itemReq.produtoId()));

            // RN01: verificar estoque disponível antes de adicionar
            if (produto.estoqueAtual() < itemReq.quantidade()) {
                // Item não incluído — estoque insuficiente (fluxo de exceção do diagrama de sequência)
                String msg = "Produto '" + produto.getNome() + "' sem estoque suficiente. " +
                             "Disponível: " + produto.estoqueAtual() + ", solicitado: " + itemReq.quantidade();
                log.warn("[UC03] {}", msg);
                throw new EstoqueInsuficienteException(msg);
            }

            // Criar ItemVenda com preço atual do produto (precoUnitario no momento da venda)
            ItemVenda item = new ItemVenda(venda, produto, itemReq.quantidade(), produto.getPrecoVenda());
            venda.adicionarItem(item);
        }

        // ── Passo 5: Validar ao menos 1 item ─────────────────────────────────
        // alt [itens.size() == 0] → cancelar venda (não registrar, não alterar estoque)
        if (venda.getItens().isEmpty()) {
            throw new NegocioException("Venda cancelada: nenhum item válido foi adicionado. " +
                    "Verifique estoque e tente novamente.");
        }

        // ── Passo 6: Calcular valor total ─────────────────────────────────────
        venda.calcularValorTotal();

        // opt [formaPagamento == CARTAO_CREDITO && parcelas > 1] → calcularValorParcela
        if (request.formaPagamento() == FormaPagamento.CARTAO_CREDITO && request.parcelas() > 1) {
            log.debug("[UC03] Venda parcelada: {} x R$ {}", request.parcelas(), venda.calcularValorParcela());
        }

        // ── Passo 7: Confirmar pagamento via Strategy ─────────────────────────
        // UC04 «include» Registrar Pagamento
        PagamentoValidator validator = PagamentoValidatorFactory.getValidator(request.formaPagamento());
        validator.validar(request.parcelas(), venda.getValorTotal().doubleValue());

        boolean pagamentoAprovado = venda.confirmarPagamento(request.formaPagamento(), request.parcelas());

        if (!pagamentoAprovado) {
            // pagamento recusado — não persiste e não baixa estoque
            throw new NegocioException("Pagamento recusado. Venda cancelada sem alteração de estoque.");
        }

        // ── Passo 8: Registrar venda ──────────────────────────────────────────
        venda.registrar();
        vendaRepository.save(venda);
        log.info("[UC03] Venda {} registrada. Total: R$ {}", venda.getId(), venda.getValorTotal());

        // ── Passo 9: Baixar estoque — loop por item ───────────────────────────
        // Cadeia: Venda → ItemVenda → Produto → Lote
        for (ItemVenda item : venda.getItens()) {
            Lote lote = loteRepository.findByProdutoId(item.getProduto().getId())
                    .orElseThrow(() -> new RecursoNaoEncontradoException(
                            "Lote não encontrado para produto: " + item.getProduto().getNome()));
            lote.baixarEstoque(item.getQuantidade());
            loteRepository.save(lote);
            log.debug("[UC03] Baixa: {} unidades de '{}'. Saldo restante: {}",
                    item.getQuantidade(), item.getProduto().getNome(), lote.getQuantidade());
        }

        // ── Passo 10: Checar alertas preventivos ─────────────────────────────
        // fork/join: após atualização do saldo — executa sequencialmente (simplificado)
        List<String> alertas = new ArrayList<>();
        for (ItemVenda item : venda.getItens()) {
            Produto produto = produtoRepository.findById(item.getProduto().getId()).orElseThrow();
            Lote lote = loteRepository.findByProdutoId(produto.getId()).orElseThrow();

            // opt: alerta estoque baixo (RN02)
            if (produto.estoqueBaixo()) {
                String alerta = "⚠ Estoque baixo: '" + produto.getNome() + "' — " +
                        lote.getQuantidade() + " unidades (mínimo: " + produto.getEstoqueMinimo() + ")";
                alertas.add(alerta);
                log.warn("[RN02] {}", alerta);
            }

            // opt: alerta vencimento próximo (RN04)
            if (lote.estaProximoVencimento(5)) {
                String alerta = "⚠ Vencimento próximo: '" + produto.getNome() + "' — " +
                        (lote.getDataValidade() != null ? lote.getDataValidade().toString() : "verificar lote");
                alertas.add(alerta);
                log.warn("[RN04] {}", alerta);
            }
        }

        return VendaResponse.from(venda, alertas);
    }

    @Transactional(readOnly = true)
    public List<VendaResponse> listarVendas() {
        return vendaRepository.findAll().stream()
                .map(v -> VendaResponse.from(v, List.of()))
                .toList();
    }

    @Transactional(readOnly = true)
    public VendaResponse buscarPorId(Long id) {
        Venda venda = vendaRepository.findById(id)
                .orElseThrow(() -> new RecursoNaoEncontradoException("Venda não encontrada: " + id));
        return VendaResponse.from(venda, List.of());
    }

    @Transactional(readOnly = true)
    public List<VendaResponse> buscarPorCliente(Long clienteId) {
        return vendaRepository.findByClienteId(clienteId).stream()
                .map(v -> VendaResponse.from(v, List.of()))
                .toList();
    }
}
