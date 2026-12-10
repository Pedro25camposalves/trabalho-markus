package com.girosmart.service;

import com.girosmart.domain.Fornecedor;
import com.girosmart.domain.Lote;
import com.girosmart.domain.NotaFiscalEntrada;
import com.girosmart.domain.Produto;
import com.girosmart.dto.request.NfeRequest;
import com.girosmart.dto.response.NfeResponse;
import com.girosmart.exception.NegocioException;
import com.girosmart.exception.RecursoNaoEncontradoException;
import com.girosmart.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class NotaFiscalService {

    private final NotaFiscalEntradaRepository nfeRepository;
    private final FornecedorRepository fornecedorRepository;
    private final ProdutoRepository produtoRepository;
    private final LoteRepository loteRepository;

    @Transactional(readOnly = true)
    public List<NfeResponse> listarTodas() {
        return nfeRepository.findAll().stream().map(NfeResponse::from).toList();
    }

    @Transactional
    public NfeResponse cadastrar(NfeRequest request) {
        if (nfeRepository.existsByChaveAcesso(request.chaveAcesso())) {
            throw new NegocioException("NF-e com esta chave de acesso já cadastrada.");
        }
        Fornecedor fornecedor = fornecedorRepository.findById(request.fornecedorId())
                .orElseThrow(() -> new RecursoNaoEncontradoException("Fornecedor não encontrado."));

        NotaFiscalEntrada nfe = new NotaFiscalEntrada();
        nfe.setNumero(request.numero());
        nfe.setChaveAcesso(request.chaveAcesso());
        nfe.setDataEmissao(request.dataEmissao());
        nfe.setFornecedor(fornecedor);
        return NfeResponse.from(nfeRepository.save(nfe));
    }

    /**
     * Validação SEFAZ (mock) + dar baixa na NF-e + atualizar lote do produto.
     */
    @Transactional
    public NfeResponse validarEDarBaixa(Long id, NfeRequest request) {
        NotaFiscalEntrada nfe = nfeRepository.findById(id)
                .orElseThrow(() -> new RecursoNaoEncontradoException("NF-e não encontrada: " + id));

        boolean validada = nfe.validarSefaz();
        if (!validada) {
            throw new NegocioException("NF-e inválida na SEFAZ. Chave deve ter 44 caracteres.");
        }

        nfe.registrarBaixa();

        // Atualizar ou criar lote do produto referenciado na NF
        if (request.produtoId() != null) {
            Produto produto = produtoRepository.findById(request.produtoId())
                    .orElseThrow(() -> new RecursoNaoEncontradoException("Produto não encontrado."));

            Lote lote = loteRepository.findByProdutoId(produto.getId())
                    .orElseGet(() -> new Lote(produto, 0, request.dataValidade()));

            lote.setQuantidade(lote.getQuantidade() + request.quantidade());
            lote.setDataValidade(request.dataValidade());
            loteRepository.save(lote);
        }

        return NfeResponse.from(nfeRepository.save(nfe));
    }
}
