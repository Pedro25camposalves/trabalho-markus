package com.girosmart.controller;

import com.girosmart.dto.request.NfeRequest;
import com.girosmart.dto.response.NfeResponse;
import com.girosmart.service.NotaFiscalService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/notas-fiscais")
@RequiredArgsConstructor
@PreAuthorize("hasRole('GERENTE')")
public class NotaFiscalController {

    private final NotaFiscalService service;

    @GetMapping
    public ResponseEntity<List<NfeResponse>> listar() {
        return ResponseEntity.ok(service.listarTodas());
    }

    @PostMapping
    public ResponseEntity<NfeResponse> cadastrar(@Valid @RequestBody NfeRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(service.cadastrar(request));
    }

    @PostMapping("/{id}/validar")
    public ResponseEntity<NfeResponse> validarEDarBaixa(@PathVariable Long id,
                                                         @RequestBody NfeRequest request) {
        return ResponseEntity.ok(service.validarEDarBaixa(id, request));
    }
}
