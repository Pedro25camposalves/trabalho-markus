package com.girosmart.controller;

import com.girosmart.dto.request.PedidoRequest;
import com.girosmart.dto.response.PedidoResponse;
import com.girosmart.service.PedidoFornecedorService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/pedidos")
@RequiredArgsConstructor
@PreAuthorize("hasRole('GERENTE')")
public class PedidoController {

    private final PedidoFornecedorService service;

    @GetMapping
    public ResponseEntity<List<PedidoResponse>> listar() {
        return ResponseEntity.ok(service.listarTodos());
    }

    @GetMapping("/{id}")
    public ResponseEntity<PedidoResponse> buscar(@PathVariable Long id) {
        return ResponseEntity.ok(service.buscarPorId(id));
    }

    @PostMapping
    public ResponseEntity<PedidoResponse> registrar(@Valid @RequestBody PedidoRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(service.registrar(request));
    }

    @PatchMapping("/{id}/enviar")
    public ResponseEntity<PedidoResponse> enviar(@PathVariable Long id) {
        return ResponseEntity.ok(service.enviar(id));
    }

    @PatchMapping("/{id}/receber")
    public ResponseEntity<PedidoResponse> confirmarRecebimento(@PathVariable Long id) {
        return ResponseEntity.ok(service.confirmarRecebimento(id));
    }

    @PatchMapping("/{id}/cancelar")
    public ResponseEntity<PedidoResponse> cancelar(@PathVariable Long id) {
        return ResponseEntity.ok(service.cancelar(id));
    }
}
