package com.girosmart.repository;

import com.girosmart.domain.Lote;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

@Repository
public interface LoteRepository extends JpaRepository<Lote, Long> {
    Optional<Lote> findByProdutoId(Long produtoId);

    @Query("SELECT l FROM Lote l WHERE l.dataValidade IS NOT NULL AND l.dataValidade <= :dataLimite")
    List<Lote> findLotesProximosVencimento(@Param("dataLimite") LocalDate dataLimite);
}
