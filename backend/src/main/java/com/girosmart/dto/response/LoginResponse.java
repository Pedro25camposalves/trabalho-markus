package com.girosmart.dto.response;

public record LoginResponse(
        String token,
        String tipo,
        Long id,
        String nome,
        String login,
        String role
) {}
