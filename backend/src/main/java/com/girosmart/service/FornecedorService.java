package com.girosmart.service;

import com.girosmart.domain.Fornecedor;
import com.girosmart.dto.request.FornecedorRequest;
import com.girosmart.dto.response.FornecedorResponse;
import com.girosmart.exception.NegocioException;
import com.girosmart.exception.RecursoNaoEncontradoException;
import com.girosmart.repository.FornecedorRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class FornecedorService {

    private final FornecedorRepository repository;

    @Transactional(readOnly = true)
    public List<FornecedorResponse> listarTodos() {
        return repository.findAll().stream().map(FornecedorResponse::from).toList();
    }

    @Transactional(readOnly = true)
    public FornecedorResponse buscarPorId(Long id) {
        return FornecedorResponse.from(buscar(id));
    }

    @Transactional
    public FornecedorResponse cadastrar(FornecedorRequest request) {
        if (request.cnpj() != null && !request.cnpj().isBlank() && repository.existsByCnpj(request.cnpj())) {
            throw new NegocioException("CNPJ já cadastrado: " + request.cnpj());
        }
        Fornecedor f = new Fornecedor(request.nome(), request.cnpj(), request.telefone(), request.email());
        f.cadastrar();
        return FornecedorResponse.from(repository.save(f));
    }

    @Transactional
    public FornecedorResponse atualizar(Long id, FornecedorRequest request) {
        Fornecedor f = buscar(id);
        f.alterar(request.nome(), request.cnpj(), request.telefone(), request.email());
        return FornecedorResponse.from(repository.save(f));
    }

    @Transactional
    public void inativar(Long id) {
        Fornecedor f = buscar(id);
        f.setAtivo(false);
        repository.save(f);
    }

    public Fornecedor buscar(Long id) {
        return repository.findById(id)
                .orElseThrow(() -> new RecursoNaoEncontradoException("Fornecedor não encontrado: " + id));
    }
}
