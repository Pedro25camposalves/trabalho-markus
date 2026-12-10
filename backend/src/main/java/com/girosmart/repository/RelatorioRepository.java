package com.girosmart.repository;

import com.girosmart.domain.Relatorio;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;

@Repository
public interface RelatorioRepository extends JpaRepository<Relatorio, Long> {
    List<Relatorio> findByTipo(String tipo);
    List<Relatorio> findByGeradoPorId(Long funcionarioId);
}
