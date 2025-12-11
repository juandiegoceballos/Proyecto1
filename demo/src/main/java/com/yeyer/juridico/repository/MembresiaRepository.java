package com.yeyer.juridico.repository;

import com.yeyer.juridico.domain.Membresia;
import org.springframework.data.jpa.repository.JpaRepository;

/**
 * Repositorio JPA para la entidad Membresia.
 */
public interface MembresiaRepository extends JpaRepository<Membresia, Long> {
}
