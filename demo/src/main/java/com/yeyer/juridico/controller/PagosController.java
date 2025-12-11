package com.yeyer.juridico.controller;

import com.yeyer.juridico.domain.Usuario;
import com.yeyer.juridico.dto.PaymentRequest;
import com.yeyer.juridico.service.MembresiaService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/pagos")
public class PagosController {
  private final MembresiaService membresiaService;
  public PagosController(MembresiaService membresiaService) { this.membresiaService = membresiaService; }

  @PostMapping("/registrar")
  /**
   * Endpoint para registrar pagos y actualizar la membresía (RF-004).
   *
   * Activa y ajusta la membresía del usuario según el tipo adquirido.
   *
   * @param req solicitud con el id del usuario y el tipo de membresía
   * @return respuesta HTTP 200 con el usuario actualizado
   */
  public ResponseEntity<Usuario> registrarPago(@RequestBody PaymentRequest req) {
    return ResponseEntity.ok(membresiaService.actualizarTrasPago(req.getUsuarioId(), req.getTipoMembresia()));
  }
}
