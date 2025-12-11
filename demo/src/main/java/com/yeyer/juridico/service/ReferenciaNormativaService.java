package com.yeyer.juridico.service;

import com.yeyer.juridico.domain.ReferenciaNormativa;
import com.yeyer.juridico.repository.ReferenciaNormativaRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.List;

@Service
public class ReferenciaNormativaService {
  private final ReferenciaNormativaRepository repo;

  public ReferenciaNormativaService(ReferenciaNormativaRepository repo) {
    this.repo = repo;
  }

  /**
   * Lista todas las referencias normativas registradas.
   *
   * @return lista de referencias normativas
   */
  public List<ReferenciaNormativa> listar() { return repo.findAll(); }

  /**
   * Obtiene una referencia normativa por su identificador.
   *
   * @param id identificador de la referencia
   * @return la referencia normativa encontrada
   * @throws java.util.NoSuchElementException si no existe
   */
  public ReferenciaNormativa obtener(Long id) { return repo.findById(id).orElseThrow(); }

  /**
   * Crea una nueva referencia normativa.
   *
   * @param r referencia normativa a persistir
   * @return la referencia persistida
   */
  @Transactional public ReferenciaNormativa crear(ReferenciaNormativa r) { return repo.save(r); }

  /**
   * Actualiza una referencia normativa existente.
   *
   * Copia campos del objeto de entrada y persiste los cambios.
   *
   * @param id identificador de la referencia a actualizar
   * @param r datos actualizados
   * @return la referencia normativa actualizada
   */
  @Transactional public ReferenciaNormativa actualizar(Long id, ReferenciaNormativa r) {
    ReferenciaNormativa ex = repo.findById(id).orElseThrow();
    ex.setTitulo(r.getTitulo());
    ex.setEstado(r.getEstado());
    ex.setFechaPublicacion(r.getFechaPublicacion());
    ex.setFuenteOficial(r.getFuenteOficial());
    ex.setRutasDocumento(r.getRutasDocumento());
    return repo.save(ex);
  }

  /**
   * Elimina una referencia normativa por su identificador.
   *
   * @param id identificador de la referencia a eliminar
   */
  @Transactional public void eliminar(Long id) {
      if (repo.existsById(id)) {
          repo.deleteById(id);
      } else {
          throw new java.util.NoSuchElementException("No se encontró la referencia con id: " + id);
      }
  }
}
