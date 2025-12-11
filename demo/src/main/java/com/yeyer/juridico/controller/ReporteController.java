package com.yeyer.juridico.controller;

import com.yeyer.juridico.domain.Rol;
import com.yeyer.juridico.domain.Usuario;
import com.yeyer.juridico.domain.Reporte;
import com.yeyer.juridico.service.ReporteService;
import com.yeyer.juridico.service.UserService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@CrossOrigin(origins = "*", methods = { RequestMethod.GET, RequestMethod.OPTIONS })
@RequestMapping("/reportes")
public class ReporteController {
  private final ReporteService reporteService;
  private final UserService userService;

  public ReporteController(ReporteService reporteService, UserService userService) {
    this.reporteService = reporteService;
    this.userService = userService;
  }

  @GetMapping("/consultas-por-institucion")
  /**
   * Genera el reporte de consultas por institución (RF-010).
   *
   * Restringido al rol ADMINISTRADOR.
   *
   * @param userId id del usuario (cabecera)
   * @return respuesta 200 con el reporte generado o 403 si no autorizado
   */
  public ResponseEntity<Reporte> consultasPorInstitucion(@RequestHeader("X-User-Id") Long userId) {
    Usuario u = userService.obtener(userId).orElseThrow();
    if (!(u.getRol() == Rol.ADMINISTRADOR))
      return ResponseEntity.status(403).build();
    return ResponseEntity.ok(reporteService.generarConsultasPorInstitucion());
  }

  @GetMapping("/temas-mas-consultados")
  /**
   * Genera el reporte de temas más consultados (RF-010).
   *
   * Restringido al rol ADMINISTRADOR.
   *
   * @param userId id del usuario (cabecera)
   * @return respuesta 200 con el reporte generado o 403 si no autorizado
   */
  public ResponseEntity<Reporte> temasMasConsultados(@RequestHeader("X-User-Id") Long userId) {
    Usuario u = userService.obtener(userId).orElseThrow();
    if (!(u.getRol() == Rol.ADMINISTRADOR))
      return ResponseEntity.status(403).build();
    return ResponseEntity.ok(reporteService.generarTemasMasConsultados());
  }
}
