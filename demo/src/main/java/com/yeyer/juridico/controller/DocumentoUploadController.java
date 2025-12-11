package com.yeyer.juridico.controller;

import com.yeyer.juridico.domain.DocumentoAnexo;
import com.yeyer.juridico.service.DocumentoService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import java.util.List;

@RestController
@CrossOrigin(origins = "*", methods = { RequestMethod.GET, RequestMethod.POST, RequestMethod.DELETE,
        RequestMethod.OPTIONS })
@RequestMapping("/api/documentos")
public class DocumentoUploadController {

    private final DocumentoService documentoService;

    public DocumentoUploadController(DocumentoService documentoService) {
        this.documentoService = documentoService;
    }

    @PostMapping("/upload")
    public ResponseEntity<DocumentoAnexo> handleUpload(@RequestParam("file") MultipartFile file) {
        DocumentoAnexo anexo = documentoService.guardar(file);
        return ResponseEntity.ok(anexo);
    }

    @GetMapping
    public ResponseEntity<List<DocumentoAnexo>> listarDocumentos() {
        return ResponseEntity.ok(documentoService.listar());
    }
}