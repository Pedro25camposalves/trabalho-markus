package com.girosmart.repository;

import com.girosmart.domain.NotaFiscalEntrada;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface NotaFiscalEntradaRepository extends JpaRepository<NotaFiscalEntrada, Long> {
    Optional<NotaFiscalEntrada> findByChaveAcesso(String chaveAcesso);
    boolean existsByChaveAcesso(String chaveAcesso);
}
