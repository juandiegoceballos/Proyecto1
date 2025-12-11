package com.yeyer.juridico.service;

import com.yeyer.juridico.domain.Plantilla;
import com.yeyer.juridico.repository.PlantillaRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class PlantillaService {
  private final PlantillaRepository plantillaRepository;

  public PlantillaService(PlantillaRepository plantillaRepository) {
    this.plantillaRepository = plantillaRepository;
  }

  /**
   * Devuelve el catálogo completo de plantillas disponibles.
   *
   * @return lista de plantillas persistidas
   */
  public List<Plantilla> catalogo() {
    return plantillaRepository.findAll();
  }

  public Plantilla crear(Plantilla plantilla) {
    return plantillaRepository.save(plantilla);
  }

  public Plantilla obtener(Long id) {
    return plantillaRepository.findById(id).orElseThrow();
  }

  public Plantilla actualizar(Long id, Plantilla datosActualizados) {
    Plantilla p = obtener(id);
    p.setNombre(datosActualizados.getNombre());
    p.setTipoDocumento(datosActualizados.getTipoDocumento());
    p.setEstructuraFormulario(datosActualizados.getEstructuraFormulario());
    return plantillaRepository.save(p);
  }

  public void eliminar(Long id) {
    Plantilla p = obtener(id);
    plantillaRepository.delete(p);
  }

  public String generarTexto(Long plantillaId) {
    Plantilla p = plantillaRepository.findById(plantillaId).orElseThrow();
    // Se devuelve el texto tal cual está guardado en la base de datos, sin reemplazos.
    return p.getEstructuraFormulario();
  }



}
