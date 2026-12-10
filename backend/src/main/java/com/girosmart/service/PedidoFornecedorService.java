package com.girosmart.service;

import com.girosmart.domain.Fornecedor;
import com.girosmart.domain.PedidoFornecedor;
import com.girosmart.domain.Produto;
import com.girosmart.dto.request.PedidoRequest;
import com.girosmart.dto.response.PedidoResponse;
import com.girosmart.exception.RecursoNaoEncontradoException;
import com.girosmart.repository.FornecedorRepository;
import com.girosmart.repository.PedidoFornecedorRepository;
import com.girosmart.repository.ProdutoRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class PedidoFornecedorService {

    private final PedidoFornecedorRepository pedidoRepository;
    private final FornecedorRepository fornecedorRepository;
    private final ProdutoRepository produtoRepository;

    @Transactional(readOnly = true)
    public List<PedidoResponse> listarTodos() {
        return pedidoRepository.findAll().stream().map(PedidoResponse::from).toList();
    }

    @Transactional(readOnly = true)
    public PedidoResponse buscarPorId(Long id) {
        return PedidoResponse.from(buscar(id));
    }

    @Transactional
    public PedidoResponse registrar(PedidoRequest request) {
        Fornecedor fornecedor = fornecedorRepository.findById(request.fornecedorId())
                .orElseThrow(() -> new RecursoNaoEncontradoException("Fornecedor não encontrado."));

        List<Produto> produtos = request.produtoIds().stream()
                .map(pid -> produtoRepository.findById(pid)
                        .orElseThrow(() -> new RecursoNaoEncontradoException("Produto não encontrado: " + pid)))
                .toList();

        PedidoFornecedor pedido = new PedidoFornecedor(fornecedor, request.observacao());
        pedido.getProdutos().addAll(produtos);
        pedido.registrar();
        return PedidoResponse.from(pedidoRepository.save(pedido));
    }

    @Transactional
    public PedidoResponse enviar(Long id) {
        PedidoFornecedor pedido = buscar(id);
        pedido.enviarSolicitacao();
        return PedidoResponse.from(pedidoRepository.save(pedido));
    }

    @Transactional
    public PedidoResponse confirmarRecebimento(Long id) {
        PedidoFornecedor pedido = buscar(id);
        pedido.confirmarRecebimento();
        return PedidoResponse.from(pedidoRepository.save(pedido));
    }

    @Transactional
    public PedidoResponse cancelar(Long id) {
        PedidoFornecedor pedido = buscar(id);
        pedido.cancelar();
        return PedidoResponse.from(pedidoRepository.save(pedido));
    }

    private PedidoFornecedor buscar(Long id) {
        return pedidoRepository.findById(id)
                .orElseThrow(() -> new RecursoNaoEncontradoException("Pedido não encontrado: " + id));
    }
}
