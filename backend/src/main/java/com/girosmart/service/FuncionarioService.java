package com.girosmart.service;

import com.girosmart.domain.Funcionario;
import com.girosmart.domain.Gerente;
import com.girosmart.dto.request.FuncionarioRequest;
import com.girosmart.dto.response.FuncionarioResponse;
import com.girosmart.exception.NegocioException;
import com.girosmart.exception.RecursoNaoEncontradoException;
import com.girosmart.repository.FuncionarioRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class FuncionarioService {

    private final FuncionarioRepository repository;
    private final PasswordEncoder passwordEncoder;

    @Transactional(readOnly = true)
    public List<FuncionarioResponse> listarTodos() {
        return repository.findAll().stream().map(FuncionarioResponse::from).toList();
    }

    @Transactional(readOnly = true)
    public FuncionarioResponse buscarPorId(Long id) {
        return FuncionarioResponse.from(buscar(id));
    }

    @Transactional
    public FuncionarioResponse cadastrar(FuncionarioRequest request) {
        if (repository.existsByLogin(request.login())) {
            throw new NegocioException("Login já cadastrado: " + request.login());
        }
        Funcionario funcionario;
        if ("GERENTE".equalsIgnoreCase(request.dtype())) {
            funcionario = new Gerente(request.nome(), request.login(),
                    passwordEncoder.encode(request.senha()), request.nivelAcesso());
        } else {
            funcionario = new Funcionario(request.nome(), request.login(), passwordEncoder.encode(request.senha()));
        }
        return FuncionarioResponse.from(repository.save(funcionario));
    }

    @Transactional
    public FuncionarioResponse atualizar(Long id, FuncionarioRequest request) {
        Funcionario f = buscar(id);
        f.setNome(request.nome());
        if (request.senha() != null && !request.senha().isBlank()) {
            f.setSenha(passwordEncoder.encode(request.senha()));
        }
        if (f instanceof Gerente g && request.nivelAcesso() != null) {
            g.setNivelAcesso(request.nivelAcesso());
        }
        return FuncionarioResponse.from(repository.save(f));
    }

    @Transactional
    public void alterarAtivo(Long id, boolean ativo) {
        Funcionario f = buscar(id);
        f.setAtivo(ativo);
        repository.save(f);
    }

    private Funcionario buscar(Long id) {
        return repository.findById(id)
                .orElseThrow(() -> new RecursoNaoEncontradoException("Funcionário não encontrado: " + id));
    }
}
