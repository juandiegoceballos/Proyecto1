package com.yeyer.juridico.repository;

import com.yeyer.juridico.domain.ReferenciaNormativa;
import org.springframework.data.jpa.repository.JpaRepository;

/**
 * Repositorio JPA para la entidad ReferenciaNormativa.
 */
public interface ReferenciaNormativaRepository extends JpaRepository<ReferenciaNormativa, Long> {
}
