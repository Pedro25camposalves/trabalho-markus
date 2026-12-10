package com.girosmart.controller;

import com.girosmart.dto.response.LoteResponse;
import com.girosmart.service.LoteService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/estoque")
@RequiredArgsConstructor
public class LoteController {

    private final LoteService service;

    @GetMapping
    public ResponseEntity<List<LoteResponse>> listar() {
        return ResponseEntity.ok(service.listarTodos());
    }

    @GetMapping("/vencendo")
    public ResponseEntity<List<LoteResponse>> proximosVencimento(
            @RequestParam(defaultValue = "5") int dias) {
        return ResponseEntity.ok(service.listarProximosVencimento(dias));
    }

    @GetMapping("/produto/{produtoId}")
    public ResponseEntity<LoteResponse> buscarPorProduto(@PathVariable Long produtoId) {
        return ResponseEntity.ok(service.buscarPorProduto(produtoId));
    }
}
