package com.yeyer.juridico.controller;

import com.yeyer.juridico.domain.Plantilla;
import com.yeyer.juridico.domain.Rol;
import com.yeyer.juridico.domain.Usuario;
import com.yeyer.juridico.domain.ConsultaRegistro;
import com.yeyer.juridico.dto.GenerateDocumentRequest;
import com.yeyer.juridico.dto.PlantillaRequest;
import com.yeyer.juridico.service.PlantillaService;
import com.yeyer.juridico.service.UserService;
import com.yeyer.juridico.repository.ConsultaRegistroRepository;
import com.yeyer.juridico.util.DocumentConversionService;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.time.LocalDateTime;

@RestController
@CrossOrigin(origins = "*", methods = { RequestMethod.GET, RequestMethod.POST, RequestMethod.PUT, RequestMethod.DELETE,
    RequestMethod.OPTIONS })
@RequestMapping
public class PlantillaController {
  private final PlantillaService plantillaService;
  private final UserService userService;
  private final DocumentConversionService conversionService;
  private final ConsultaRegistroRepository consultaRegistroRepository;

  public PlantillaController(PlantillaService plantillaService, UserService userService,
      DocumentConversionService conversionService, ConsultaRegistroRepository consultaRegistroRepository) {
    this.plantillaService = plantillaService;
    this.userService = userService;
    this.conversionService = conversionService;
    this.consultaRegistroRepository = consultaRegistroRepository;
  }

  @GetMapping("/plantillas")
  public List<Plantilla> catalogo() {
    return plantillaService.catalogo();
  }

  @PostMapping("/plantillas/crear")
  public ResponseEntity<Plantilla> crear(@RequestBody PlantillaRequest request) {
    Usuario u = userService.obtener(request.getUserId()).orElseThrow();
    if (!(u.getRol() == Rol.ABOGADO || u.getRol() == Rol.ADMINISTRADOR))
      return ResponseEntity.status(403).build();

    Plantilla p = new Plantilla();
    p.setNombre(request.getNombre());
    p.setTipoDocumento(request.getTipoDocumento());
    p.setEstructuraFormulario(request.getEstructuraFormulario());

    return ResponseEntity.ok(plantillaService.crear(p));
  }

  @PutMapping("/plantillas/{id}")
  public ResponseEntity<Plantilla> actualizar(@PathVariable Long id, @RequestBody PlantillaRequest request) {
    Usuario u = userService.obtener(request.getUserId()).orElseThrow();
    if (!(u.getRol() == Rol.ABOGADO || u.getRol() == Rol.ADMINISTRADOR))
      return ResponseEntity.status(403).build();

    Plantilla p = new Plantilla();
    p.setNombre(request.getNombre());
    p.setTipoDocumento(request.getTipoDocumento());
    p.setEstructuraFormulario(request.getEstructuraFormulario());

    return ResponseEntity.ok(plantillaService.actualizar(id, p));
  }

  @DeleteMapping("/plantillas/{id}")
  public ResponseEntity<Void> eliminar(@PathVariable Long id, @RequestParam Long userId) {
    Usuario u = userService.obtener(userId).orElseThrow();
    if (!(u.getRol() == Rol.ABOGADO || u.getRol() == Rol.ADMINISTRADOR))
      return ResponseEntity.status(403).build();
    plantillaService.eliminar(id);
    return ResponseEntity.noContent().build();
  }

  @PostMapping("/documentos/generar")
  public ResponseEntity<byte[]> generar(@RequestBody GenerateDocumentRequest request) {
    // Validación manual de usuario y gobernanza
    Usuario u = userService.obtener(request.getUserId()).orElseThrow();
    userService.verificarYContabilizarConsulta(u);

    // Registro de consulta para reportes (RF-60)
    Plantilla p = plantillaService.obtener(request.getPlantillaId());
    ConsultaRegistro cr = new ConsultaRegistro();
    cr.setUsuarioId(u.getId());
    cr.setInstitucion(u.getInstitucion());
    cr.setTipoDocumento(p.getTipoDocumento() != null ? p.getTipoDocumento() : p.getNombre());
    cr.setFechaHora(LocalDateTime.now());
    consultaRegistroRepository.save(cr);

    String texto = p.getEstructuraFormulario();

    // Reemplazo de variables
    if (request.getDatos() != null) {
      for (java.util.Map.Entry<String, String> entry : request.getDatos().entrySet()) {
        String key = "\\{\\{" + entry.getKey() + "\\}\\}";
        texto = texto.replaceAll(key, entry.getValue());
      }
    }

    byte[] archivo;
    String filename;
    MediaType type;

    if ("PDF".equalsIgnoreCase(request.getFormat())) {
      archivo = conversionService.toPdf(texto);
      filename = "documento.pdf";
      type = MediaType.APPLICATION_PDF;
    } else {
      archivo = conversionService.toDocx(texto);
      filename = "documento.docx";
      type = MediaType.APPLICATION_OCTET_STREAM;
    }

    return ResponseEntity.ok()
        .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"" + filename + "\"")
        .contentType(type)
        .body(archivo);
  }
}
