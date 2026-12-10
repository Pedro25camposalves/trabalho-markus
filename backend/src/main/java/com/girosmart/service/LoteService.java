package com.girosmart.service;

import com.girosmart.domain.Lote;
import com.girosmart.dto.response.LoteResponse;
import com.girosmart.exception.RecursoNaoEncontradoException;
import com.girosmart.repository.LoteRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;

@Service
@RequiredArgsConstructor
public class LoteService {

    private final LoteRepository loteRepository;

    @Transactional(readOnly = true)
    public List<LoteResponse> listarTodos() {
        return loteRepository.findAll().stream().map(LoteResponse::from).toList();
    }

    @Transactional(readOnly = true)
    public List<LoteResponse> listarProximosVencimento(int dias) {
        LocalDate dataLimite = LocalDate.now().plusDays(dias);
        return loteRepository.findLotesProximosVencimento(dataLimite).stream()
                .map(LoteResponse::from).toList();
    }

    @Transactional(readOnly = true)
    public LoteResponse buscarPorProduto(Long produtoId) {
        Lote lote = loteRepository.findByProdutoId(produtoId)
                .orElseThrow(() -> new RecursoNaoEncontradoException("Lote não encontrado para produto: " + produtoId));
        return LoteResponse.from(lote);
    }
}
