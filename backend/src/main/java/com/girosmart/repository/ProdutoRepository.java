package com.girosmart.repository;

import com.girosmart.domain.Produto;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ProdutoRepository extends JpaRepository<Produto, Long> {
    List<Produto> findByCategoriaId(Long categoriaId);
    List<Produto> findByAtivoTrue();

    @Query("SELECT p FROM Produto p JOIN p.lote l WHERE p.ativo = true AND l.quantidade <= p.estoqueMinimo")
    List<Produto> findProdutosComEstoqueBaixo();

    @Query("SELECT p FROM Produto p JOIN FETCH p.lote l JOIN FETCH p.categoria WHERE p.ativo = true")
    List<Produto> findAllWithLoteAndCategoria();
}
