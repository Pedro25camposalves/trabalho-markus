package com.girosmart.service;

import com.girosmart.domain.Categoria;
import com.girosmart.dto.request.CategoriaRequest;
import com.girosmart.dto.response.CategoriaResponse;
import com.girosmart.exception.NegocioException;
import com.girosmart.exception.RecursoNaoEncontradoException;
import com.girosmart.repository.CategoriaRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class CategoriaService {

    private final CategoriaRepository repository;

    @Transactional(readOnly = true)
    public List<CategoriaResponse> listarTodas() {
        return repository.findAll().stream().map(CategoriaResponse::from).toList();
    }

    @Transactional
    public CategoriaResponse cadastrar(CategoriaRequest request) {
        if (repository.existsByNome(request.nome())) {
            throw new NegocioException("Categoria já existe: " + request.nome());
        }
        Categoria c = new Categoria(request.nome());
        c.cadastrar();
        return CategoriaResponse.from(repository.save(c));
    }

    @Transactional
    public CategoriaResponse atualizar(Long id, CategoriaRequest request) {
        Categoria c = repository.findById(id)
                .orElseThrow(() -> new RecursoNaoEncontradoException("Categoria não encontrada: " + id));
        c.setNome(request.nome());
        return CategoriaResponse.from(repository.save(c));
    }

    @Transactional
    public void deletar(Long id) {
        Categoria c = repository.findById(id)
                .orElseThrow(() -> new RecursoNaoEncontradoException("Categoria não encontrada: " + id));
        repository.delete(c);
    }
}
