package com.yeyer.juridico.service;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.yeyer.juridico.domain.Reporte;
import com.yeyer.juridico.domain.TipoReporte;
import com.yeyer.juridico.repository.ConsultaRegistroRepository;
import com.yeyer.juridico.repository.ReporteRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
public class ReporteService {
  private final ConsultaRegistroRepository consultaRepo;
  private final ReporteRepository reporteRepository;
  private final ObjectMapper objectMapper;

  public ReporteService(ConsultaRegistroRepository consultaRepo, ReporteRepository reporteRepository, ObjectMapper objectMapper) {
    this.consultaRepo = consultaRepo;
    this.reporteRepository = reporteRepository;
    this.objectMapper = objectMapper;
  }

  @Transactional
  /**
   * Genera y persiste el reporte de número de consultas por institución.
   *
   * Realiza una agregación sobre los registros de consulta y guarda el resultado como texto.
   *
   * @return el reporte persistido con tipo CONSULTAS_POR_INSTITUCION
   */
  public Reporte generarConsultasPorInstitucion() {
    List<Object[]> rows = consultaRepo.countByInstitucion();
    Map<String, Long> mapa = new HashMap<>();
    for (Object[] r : rows) mapa.put((String) r[0], (Long) r[1]);
    Reporte rep = new Reporte();
    rep.setTipo(TipoReporte.CONSULTAS_POR_INSTITUCION);
    rep.setGeneradoEn(LocalDateTime.now());
    try {
        rep.setDatos(objectMapper.writeValueAsString(mapa));
    } catch (JsonProcessingException e) {
        rep.setDatos("{}");
    }
    return reporteRepository.save(rep);
  }

  @Transactional
  /**
   * Genera y persiste el reporte de temas (tipos de documento) más consultados.
   *
   * Cuenta las consultas por tipo de documento y guarda el resultado como texto.
   *
   * @return el reporte persistido con tipo TEMAS_MAS_CONSULTADOS
   */
  public Reporte generarTemasMasConsultados() {
    List<Object[]> rows = consultaRepo.countByTipoDocumento();
    Map<String, Long> mapa = new HashMap<>();
    for (Object[] r : rows) mapa.put((String) r[0], (Long) r[1]);
    Reporte rep = new Reporte();
    rep.setTipo(TipoReporte.TEMAS_MAS_CONSULTADOS);
    rep.setGeneradoEn(LocalDateTime.now());
    try {
        rep.setDatos(objectMapper.writeValueAsString(mapa));
    } catch (JsonProcessingException e) {
        rep.setDatos("{}");
    }
    return reporteRepository.save(rep);
  }
}
