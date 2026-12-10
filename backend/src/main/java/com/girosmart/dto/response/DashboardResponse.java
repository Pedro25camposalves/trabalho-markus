package com.girosmart.dto.response;

import java.math.BigDecimal;
import java.util.List;

public record DashboardResponse(
        long vendasHoje,
        BigDecimal totalHoje,
        int produtosComEstoqueBaixo,
        int lotesProximosVencimento,
        List<String> alertas
) {}
