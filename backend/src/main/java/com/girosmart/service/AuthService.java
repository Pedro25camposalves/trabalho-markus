package com.girosmart.service;

import com.girosmart.domain.Funcionario;
import com.girosmart.dto.request.LoginRequest;
import com.girosmart.dto.response.LoginResponse;
import com.girosmart.repository.FuncionarioRepository;
import com.girosmart.security.JwtTokenProvider;
import lombok.RequiredArgsConstructor;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final AuthenticationManager authenticationManager;
    private final FuncionarioRepository funcionarioRepository;
    private final JwtTokenProvider jwtTokenProvider;

    public LoginResponse login(LoginRequest request) {
        authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(request.login(), request.senha()));

        Funcionario f = funcionarioRepository.findByLogin(request.login()).orElseThrow();
        String token = jwtTokenProvider.gerarToken(f.getId(), f.getLogin(), f.getRole());

        return new LoginResponse(token, "Bearer", f.getId(), f.getNome(), f.getLogin(), f.getRole());
    }
}
