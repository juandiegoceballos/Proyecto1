package com.yeyer.juridico.repository;

import com.yeyer.juridico.domain.Plantilla;
import org.springframework.data.jpa.repository.JpaRepository;

/**
 * Repositorio JPA para la entidad Plantilla.
 */
public interface PlantillaRepository extends JpaRepository<Plantilla, Long> {
}
