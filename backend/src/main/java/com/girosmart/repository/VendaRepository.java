package com.girosmart.repository;

import com.girosmart.domain.Venda;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;

@Repository
public interface VendaRepository extends JpaRepository<Venda, Long> {
    List<Venda> findByClienteId(Long clienteId);
    List<Venda> findByFuncionarioId(Long funcionarioId);

    @Query("SELECT v FROM Venda v WHERE v.dataHora BETWEEN :inicio AND :fim ORDER BY v.dataHora DESC")
    List<Venda> findByPeriodo(@Param("inicio") LocalDateTime inicio, @Param("fim") LocalDateTime fim);

    @Query("SELECT COUNT(v) FROM Venda v WHERE v.dataHora >= :inicio")
    long countVendasDesde(@Param("inicio") LocalDateTime inicio);

    @Query("SELECT SUM(v.valorTotal) FROM Venda v WHERE v.dataHora >= :inicio")
    java.math.BigDecimal sumValorTotalDesde(@Param("inicio") LocalDateTime inicio);
}
