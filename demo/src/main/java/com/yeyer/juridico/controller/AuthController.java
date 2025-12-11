package com.yeyer.juridico.controller;

import com.yeyer.juridico.domain.Usuario;
import com.yeyer.juridico.dto.RegistrationRequest;
import com.yeyer.juridico.service.UserService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/auth")
public class AuthController {
  private final UserService userService;
  public AuthController(UserService userService) { this.userService = userService; }

  @PostMapping("/registro")
  /**
   * Endpoint de registro de usuarios (RF-001).
   *
   * Valida el dominio de correo institucional en el servicio y crea el usuario con su membresía.
   *
   * @param req solicitud de registro con datos del usuario
   * @return respuesta HTTP 200 con el usuario creado
   */
  public ResponseEntity<Usuario> registrar(@RequestBody RegistrationRequest req) {
    return ResponseEntity.ok(userService.registrar(req));
  }
}
