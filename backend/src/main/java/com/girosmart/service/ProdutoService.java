package com.girosmart.service;

import com.girosmart.domain.Categoria;
import com.girosmart.domain.Lote;
import com.girosmart.domain.Produto;
import com.girosmart.dto.request.ProdutoRequest;
import com.girosmart.dto.response.ProdutoResponse;
import com.girosmart.exception.RecursoNaoEncontradoException;
import com.girosmart.repository.CategoriaRepository;
import com.girosmart.repository.LoteRepository;
import com.girosmart.repository.ProdutoRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class ProdutoService {

    private final ProdutoRepository produtoRepository;
    private final CategoriaRepository categoriaRepository;
    private final LoteRepository loteRepository;

    @Transactional(readOnly = true)
    public List<ProdutoResponse> listarTodos() {
        return produtoRepository.findAllWithLoteAndCategoria().stream()
                .map(ProdutoResponse::from).toList();
    }

    @Transactional(readOnly = true)
    public ProdutoResponse buscarPorId(Long id) {
        return ProdutoResponse.from(buscar(id));
    }

    @Transactional(readOnly = true)
    public List<ProdutoResponse> buscarPorCategoria(Long categoriaId) {
        return produtoRepository.findByCategoriaId(categoriaId).stream()
                .map(ProdutoResponse::from).toList();
    }

    @Transactional
    public ProdutoResponse cadastrar(ProdutoRequest request) {
        Categoria cat = categoriaRepository.findById(request.categoriaId())
                .orElseThrow(() -> new RecursoNaoEncontradoException("Categoria não encontrada: " + request.categoriaId()));

        Produto produto = new Produto(request.nome(), request.descricao(),
                request.precoVenda(), request.estoqueMinimo(), cat);
        produto = produtoRepository.save(produto);

        // Criar lote inicial (associação 1:1 Produto-Lote)
        Lote lote = new Lote(produto, request.quantidadeInicial(), request.dataValidade());
        lote.registrar();
        loteRepository.save(lote);
        produto.setLote(lote);

        return ProdutoResponse.from(produto);
    }

    @Transactional
    public ProdutoResponse atualizar(Long id, ProdutoRequest request) {
        Produto produto = buscar(id);
        Categoria cat = categoriaRepository.findById(request.categoriaId())
                .orElseThrow(() -> new RecursoNaoEncontradoException("Categoria não encontrada: " + request.categoriaId()));

        produto.setNome(request.nome());
        produto.setDescricao(request.descricao());
        produto.setPrecoVenda(request.precoVenda());
        produto.setEstoqueMinimo(request.estoqueMinimo());
        produto.setCategoria(cat);
        return ProdutoResponse.from(produtoRepository.save(produto));
    }

    @Transactional
    public void inativar(Long id) {
        Produto p = buscar(id);
        p.setAtivo(false);
        produtoRepository.save(p);
    }

    public Produto buscar(Long id) {
        return produtoRepository.findById(id)
                .orElseThrow(() -> new RecursoNaoEncontradoException("Produto não encontrado: " + id));
    }
}
