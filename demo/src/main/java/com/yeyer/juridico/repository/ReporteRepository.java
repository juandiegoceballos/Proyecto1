package com.yeyer.juridico.repository;

import com.yeyer.juridico.domain.Reporte;
import org.springframework.data.jpa.repository.JpaRepository;

/**
 * Repositorio JPA para la entidad Reporte.
 */
public interface ReporteRepository extends JpaRepository<Reporte, Long> {
}
