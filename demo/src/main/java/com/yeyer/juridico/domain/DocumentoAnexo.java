package com.yeyer.juridico.domain;

import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.Data;
import java.time.LocalDateTime;

@Entity
@Table
@Data
public class DocumentoAnexo {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    private String nombreOriginal;
    private String tipoMime;
    private LocalDateTime fechaCarga;
    private String rutaAlmacenamiento;
}