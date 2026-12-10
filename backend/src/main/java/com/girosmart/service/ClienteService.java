package com.girosmart.service;

import com.girosmart.domain.Cliente;
import com.girosmart.dto.request.ClienteRequest;
import com.girosmart.dto.response.ClienteResponse;
import com.girosmart.exception.NegocioException;
import com.girosmart.exception.RecursoNaoEncontradoException;
import com.girosmart.repository.ClienteRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class ClienteService {

    private final ClienteRepository repository;

    @Transactional(readOnly = true)
    public List<ClienteResponse> listarTodos() {
        return repository.findAll().stream().map(ClienteResponse::from).toList();
    }

    @Transactional(readOnly = true)
    public ClienteResponse buscarPorId(Long id) {
        return ClienteResponse.from(buscar(id));
    }

    @Transactional
    public ClienteResponse cadastrar(ClienteRequest request) {
        if (request.cpf() != null && !request.cpf().isBlank() && repository.existsByCpf(request.cpf())) {
            throw new NegocioException("CPF já cadastrado: " + request.cpf());
        }
        Cliente c = new Cliente(request.nome(), request.cpf(), request.telefone());
        c.cadastrar();
        return ClienteResponse.from(repository.save(c));
    }

    @Transactional
    public ClienteResponse atualizar(Long id, ClienteRequest request) {
        Cliente c = buscar(id);
        c.setNome(request.nome());
        c.setCpf(request.cpf());
        c.setTelefone(request.telefone());
        return ClienteResponse.from(repository.save(c));
    }

    @Transactional
    public void inativar(Long id) {
        Cliente c = buscar(id);
        c.setAtivo(false);
        repository.save(c);
    }

    private Cliente buscar(Long id) {
        return repository.findById(id)
                .orElseThrow(() -> new RecursoNaoEncontradoException("Cliente não encontrado: " + id));
    }
}
