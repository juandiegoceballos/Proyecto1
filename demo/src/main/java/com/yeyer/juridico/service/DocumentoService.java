package com.yeyer.juridico.service;

import com.yeyer.juridico.domain.DocumentoAnexo;
import com.yeyer.juridico.repository.DocumentoAnexoRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.time.LocalDateTime;
import java.util.UUID;

@Service
public class DocumentoService {

    private final DocumentoAnexoRepository documentoAnexoRepository;
    private final Path rootLocation;

    public DocumentoService(DocumentoAnexoRepository documentoAnexoRepository, 
                          @Value("${storage.location}") String storageLocation) {
        this.documentoAnexoRepository = documentoAnexoRepository;
        this.rootLocation = Paths.get(storageLocation);
        init();
    }

    private void init() {
        try {
            Files.createDirectories(rootLocation);
        } catch (IOException e) {
            throw new RuntimeException("No se pudo inicializar el almacenamiento", e);
        }
    }

    public DocumentoAnexo guardar(MultipartFile file) {
        try {
            if (file.isEmpty()) {
                throw new IllegalArgumentException("El archivo está vacío");
            }
            
            // Generar nombre único
            String originalFilename = file.getOriginalFilename();
            String extension = originalFilename.substring(originalFilename.lastIndexOf("."));
            String nuevoNombre = UUID.randomUUID().toString() + extension;
            
            // Guardar archivo físicamente
            Path destinationFile = this.rootLocation.resolve(Paths.get(nuevoNombre)).normalize().toAbsolutePath();
            Files.copy(file.getInputStream(), destinationFile);
            
            // Guardar metadatos en DB
            DocumentoAnexo anexo = new DocumentoAnexo();
            anexo.setNombreOriginal(originalFilename);
            anexo.setTipoMime(file.getContentType());
            anexo.setFechaCarga(LocalDateTime.now());
            anexo.setRutaAlmacenamiento(destinationFile.toString());
            
            return documentoAnexoRepository.save(anexo);
            
        } catch (IOException e) {
            throw new RuntimeException("Fallo al almacenar el archivo", e);
        }
    }

    public java.util.List<DocumentoAnexo> listar() {
        return documentoAnexoRepository.findAll();
    }
}