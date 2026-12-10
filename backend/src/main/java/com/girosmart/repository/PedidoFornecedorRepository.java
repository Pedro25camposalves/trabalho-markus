package com.girosmart.repository;

import com.girosmart.domain.PedidoFornecedor;
import com.girosmart.domain.enums.StatusPedido;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface PedidoFornecedorRepository extends JpaRepository<PedidoFornecedor, Long> {
    List<PedidoFornecedor> findByFornecedorId(Long fornecedorId);
    List<PedidoFornecedor> findByStatus(StatusPedido status);
}
