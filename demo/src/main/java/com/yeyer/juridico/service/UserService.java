package com.yeyer.juridico.service;

import com.yeyer.juridico.domain.Membresia;
import com.yeyer.juridico.domain.TipoMembresia;
import com.yeyer.juridico.domain.Usuario;
import com.yeyer.juridico.dto.RegistrationRequest;
import com.yeyer.juridico.repository.UsuarioRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.time.LocalDate;
import java.util.Optional;

@Service
public class UserService {
  private final UsuarioRepository usuarioRepository;

  public UserService(UsuarioRepository usuarioRepository) {
    this.usuarioRepository = usuarioRepository;
  }

  @Transactional
  /**
   * Registra un nuevo usuario en el sistema.
   *
   * Realiza la validación del dominio de correo institucional (regla RF-002),
   * crea una membresía activa con límites y vigencia inicial y persiste el usuario.
   *
   * @param req datos de registro del usuario (correo, rol, institución, secretaria, tipo de membresía)
   * @return el usuario persistido con su membresía asociada
   * @throws IllegalArgumentException si el correo no pertenece a un dominio institucional válido
   */
  public Usuario registrar(RegistrationRequest req) {
    if (!esDominioInstitucionalValido(req.getEmailInstitucional())) throw new IllegalArgumentException("Dominio de correo no válido");
    Usuario u = new Usuario();
    u.setEmailInstitucional(req.getEmailInstitucional());
    u.setRol(req.getRol());
    u.setInstitucion(req.getInstitucion());
    u.setSecretaria(req.getSecretaria());
    Membresia m = new Membresia();
    m.setTipo(req.getTipoMembresia());
    m.setActiva(Boolean.TRUE);
    m.setVigenciaHasta(LocalDate.now().plusYears(1));
    m.setLimiteConsultasMes(limitePorTipo(req.getTipoMembresia()));
    m.setTiposDocumentosDisponibles("*");
    u.setMembresia(m);
    u.setConsultasMes(0);
    u.setConsultasMesResetAt(LocalDate.now());
    return usuarioRepository.save(u);
  }

  /**
   * Obtiene un usuario por su identificador.
   *
   * @param id identificador del usuario
   * @return un Optional con el usuario si existe, o vacío si no se encuentra
   */
  public Optional<Usuario> obtener(Long id) {
    return usuarioRepository.findById(id);
  }

  /**
   * Lista todos los usuarios.
   *
   * @return lista de usuarios
   */
  public java.util.List<Usuario> listar() {
    return usuarioRepository.findAll();
  }

  /**
   * Verifica si el correo tiene un dominio válido.
   *
   * Se modificó para aceptar cualquier dominio de correo (Gmail, Hotmail, etc.)
   * además de los institucionales.
   *
   * @param email correo electrónico a validar
   * @return true si el correo es válido, false en caso contrario
   */
  public boolean esDominioInstitucionalValido(String email) {
    if (email == null || !email.contains("@")) return false;
    // Permitir cualquier dominio
    return true;
  }

  @Transactional
  /**
   * Aplica gobernanza de acceso sobre una consulta y la contabiliza.
   *
   * Verifica membresía activa y vigencia (RF-003), controla el límite mensual de consultas,
   * resetea el contador cuando inicia un nuevo mes y persiste el incremento.
   *
   * @param u usuario sobre el que se valida y contabiliza la consulta
   * @throws IllegalStateException si la membresía está inactiva, vencida o el límite mensual fue excedido
   */
  public void verificarYContabilizarConsulta(Usuario u) {
    if (u.getMembresia() == null || !Boolean.TRUE.equals(u.getMembresia().getActiva())) throw new IllegalStateException("Membresía inactiva");
    if (u.getMembresia().getVigenciaHasta() != null && u.getMembresia().getVigenciaHasta().isBefore(LocalDate.now())) throw new IllegalStateException("Membresía vencida");
    LocalDate hoy = LocalDate.now();
    if (u.getConsultasMesResetAt() == null || u.getConsultasMesResetAt().getMonthValue() != hoy.getMonthValue() || u.getConsultasMesResetAt().getYear() != hoy.getYear()) {
      u.setConsultasMes(0);
      u.setConsultasMesResetAt(hoy);
    }
    Integer limite = Optional.ofNullable(u.getMembresia().getLimiteConsultasMes()).orElse(0);
    Integer usadas = Optional.ofNullable(u.getConsultasMes()).orElse(0);
    if (usadas >= limite) throw new IllegalStateException("Límite de consultas mensual excedido");
    u.setConsultasMes(usadas + 1);
    usuarioRepository.save(u);
  }

  /**
   * Devuelve el límite de consultas mensuales permitido según el tipo de membresía.
   *
   * @param tipo tipo de membresía
   * @return número máximo de consultas por mes para ese tipo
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
