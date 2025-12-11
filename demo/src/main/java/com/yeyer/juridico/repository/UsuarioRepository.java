package com.yeyer.juridico.repository;

import com.yeyer.juridico.domain.Usuario;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

/**
 * Repositorio JPA para la entidad Usuario.
 *
 * Provee operaciones CRUD y consulta por correo institucional.
 */
public interface UsuarioRepository extends JpaRepository<Usuario, Long> {
  /**
   * Busca un usuario por su correo institucional.
   *
   * @param emailInstitucional correo institucional del usuario
   * @return Optional con el usuario si existe
   */
  Optional<Usuario> findByEmailInstitucional(String emailInstitucional);
}
