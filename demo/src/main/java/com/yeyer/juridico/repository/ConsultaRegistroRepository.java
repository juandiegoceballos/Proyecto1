package com.yeyer.juridico.repository;

import com.yeyer.juridico.domain.ConsultaRegistro;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import java.util.List;

/**
 * Repositorio JPA para la entidad ConsultaRegistro.
 *
 * Incluye consultas agregadas para analítica de uso.
 */
public interface ConsultaRegistroRepository extends JpaRepository<ConsultaRegistro, Long> {
  /**
   * Cuenta el número de consultas por institución.
   *
   * @return lista de tuplas [institución, conteo]
   */
  @Query("select cr.institucion, count(cr) from ConsultaRegistro cr group by cr.institucion")
  List<Object[]> countByInstitucion();

  /**
   * Cuenta el número de consultas por tipo de documento.
   *
   * @return lista de tuplas [tipoDocumento, conteo]
   */
  @Query("select cr.tipoDocumento, count(cr) from ConsultaRegistro cr group by cr.tipoDocumento")
  List<Object[]> countByTipoDocumento();
}
