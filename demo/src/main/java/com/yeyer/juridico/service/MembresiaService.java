package com.yeyer.juridico.service;

import com.yeyer.juridico.domain.Membresia;
import com.yeyer.juridico.domain.Pago;
import com.yeyer.juridico.domain.TipoMembresia;
import com.yeyer.juridico.domain.Usuario;
import com.yeyer.juridico.repository.PagoRepository;
import com.yeyer.juridico.repository.UsuarioRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Service
public class MembresiaService {
  private final UsuarioRepository usuarioRepository;
  private final PagoRepository pagoRepository;

  public MembresiaService(UsuarioRepository usuarioRepository, PagoRepository pagoRepository) {
    this.usuarioRepository = usuarioRepository;
    this.pagoRepository = pagoRepository;
  }

  @Transactional
  /**
   * Actualiza la membresía del usuario tras el registro de un pago.
   *
   * Activa la membresía, ajusta límites por tipo y establece una nueva vigencia de un año.
   * Además, registra la transacción en la entidad Pago.
   *
   * @param usuarioId identificador del usuario a actualizar
   * @param tipo tipo de membresía adquirida
   * @return el usuario persistido con la membresía actualizada
   */
  public Usuario actualizarTrasPago(Long usuarioId, TipoMembresia tipo) {
    Usuario u = usuarioRepository.findById(usuarioId).orElseThrow();
    
    // Registrar el pago
    Pago pago = new Pago();
    pago.setUsuario(u);
    pago.setTipoMembresia(tipo);
    pago.setFechaPago(LocalDateTime.now());
    pago.setMonto(obtenerPrecio(tipo));
    pagoRepository.save(pago);

    // Actualizar membresía
    Membresia m = u.getMembresia();
    if (m == null) m = new Membresia();
    m.setTipo(tipo);
    m.setActiva(Boolean.TRUE);
    m.setVigenciaHasta(LocalDate.now().plusYears(1));
    m.setLimiteConsultasMes(limitePorTipo(tipo));
    m.setTiposDocumentosDisponibles("*");
    u.setMembresia(m);
    return usuarioRepository.save(u);
  }

  private Double obtenerPrecio(TipoMembresia tipo) {
      if (tipo == null) return 0.0;
      return switch (tipo) {
          case GRATUITA -> 0.0;
          case INSTITUCIONAL -> 1000.0; // Precio simulado
          case PREMIUM -> 5000.0; // Precio simulado
      };
  }

  /**
   * Obtiene el límite de consultas mensuales según el tipo de membresía.
   *
   * @param tipo tipo de membresía
   * @return número máximo de consultas permitidas por mes
   */
  public int limitePorTipo(TipoMembresia tipo) {
    if (tipo == null) return 0;
    return switch (tipo) {
      case GRATUITA -> 20;
      case INSTITUCIONAL -> 2000;
      case PREMIUM -> 10000;
    };
  }
}
