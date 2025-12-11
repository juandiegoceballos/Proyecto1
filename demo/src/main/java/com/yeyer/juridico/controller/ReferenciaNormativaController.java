package com.yeyer.juridico.controller;

import com.yeyer.juridico.dto.ReferenciaRequest;
import com.yeyer.juridico.domain.Rol;
import com.yeyer.juridico.domain.Usuario;
import com.yeyer.juridico.domain.ReferenciaNormativa;
import com.yeyer.juridico.service.ReferenciaNormativaService;
import com.yeyer.juridico.service.UserService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;

import jakarta.validation.Valid;

@RestController
@CrossOrigin(origins = "*", methods = { RequestMethod.GET, RequestMethod.POST, RequestMethod.PUT, RequestMethod.DELETE,
    RequestMethod.OPTIONS })
@RequestMapping("/referencias")
public class ReferenciaNormativaController {
  private final ReferenciaNormativaService service;
  private final UserService userService;

  public ReferenciaNormativaController(ReferenciaNormativaService service, UserService userService) {
    this.service = service;
    this.userService = userService;
  }

  @GetMapping
  public List<ReferenciaNormativa> listar() {
    return service.listar();
  }

  @GetMapping("/{id}")
  public ResponseEntity<ReferenciaNormativa> obtener(@PathVariable Long id) {
    try {
      return ResponseEntity.ok(service.obtener(id));
    } catch (java.util.NoSuchElementException e) {
      return ResponseEntity.notFound().build();
    }
  }

  @PostMapping
  public ResponseEntity<ReferenciaNormativa> crear(@RequestBody @Valid ReferenciaRequest request) {
    try {
        Usuario u = userService.obtener(request.getUserId()).orElseThrow();
        if (!(u.getRol() == Rol.ABOGADO || u.getRol() == Rol.ADMINISTRADOR))
          return ResponseEntity.status(403).build();

        ReferenciaNormativa r = new ReferenciaNormativa();
        r.setTitulo(request.getTitulo());
        r.setEstado(request.getEstado());
        r.setFechaPublicacion(request.getFechaPublicacion());
        r.setFuenteOficial(request.getFuenteOficial());
        r.setRutasDocumento(request.getRutasDocumento());

        return ResponseEntity.ok(service.crear(r));
    } catch (java.util.NoSuchElementException e) {
        return ResponseEntity.badRequest().build(); // Usuario no encontrado es bad request o not found, pero 400 es mejor si request invalido
    }
  }

  @PutMapping("/{id}")
  public ResponseEntity<ReferenciaNormativa> actualizar(@PathVariable Long id, @RequestBody @Valid ReferenciaRequest request) {
    try {
        Usuario u = userService.obtener(request.getUserId()).orElseThrow();
        if (!(u.getRol() == Rol.ABOGADO || u.getRol() == Rol.ADMINISTRADOR))
          return ResponseEntity.status(403).build();

        ReferenciaNormativa r = new ReferenciaNormativa();
        r.setTitulo(request.getTitulo());
        r.setEstado(request.getEstado());
        r.setFechaPublicacion(request.getFechaPublicacion());
        r.setFuenteOficial(request.getFuenteOficial());
        r.setRutasDocumento(request.getRutasDocumento());

        return ResponseEntity.ok(service.actualizar(id, r));
    } catch (java.util.NoSuchElementException e) {
        return ResponseEntity.notFound().build();
    }
  }

  @DeleteMapping("/{id}")
  public ResponseEntity<Void> eliminar(@PathVariable Long id, @RequestParam Long userId) {
    try {
        Usuario u = userService.obtener(userId).orElseThrow();
        if (!(u.getRol() == Rol.ABOGADO || u.getRol() == Rol.ADMINISTRADOR))
          return ResponseEntity.status(403).build();
        service.eliminar(id);
        return ResponseEntity.noContent().build();
    } catch (java.util.NoSuchElementException e) {
        return ResponseEntity.notFound().build();
    }
  }
}
