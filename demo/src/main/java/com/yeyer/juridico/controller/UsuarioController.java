package com.yeyer.juridico.controller;

import com.yeyer.juridico.domain.Usuario;
import com.yeyer.juridico.service.UserService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController

@RequestMapping("/usuarios")
public class UsuarioController {
  private final UserService userService;

  public UsuarioController(UserService userService) {
    this.userService = userService;
  }

  @GetMapping("/{id}")
  public ResponseEntity<Usuario> obtener(@PathVariable Long id) {
    return userService.obtener(id)
        .map(ResponseEntity::ok)
        .orElse(ResponseEntity.notFound().build());
  }

  @GetMapping
  public java.util.List<Usuario> listar() {
    return userService.listar();
  }
}
