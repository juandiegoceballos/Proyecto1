package com.yeyer.juridico.dto;

import lombok.Data;

@Data
public class DocumentoRequest {
    private String contenido; // El texto directo del documento
    private String formato;   // PDF o DOCX
}
