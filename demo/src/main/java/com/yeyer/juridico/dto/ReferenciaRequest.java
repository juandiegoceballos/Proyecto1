package com.yeyer.juridico.dto;

import com.yeyer.juridico.domain.EstadoNorma;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

import java.time.LocalDate;

@Data
public class ReferenciaRequest {
    private Long userId;

    @NotBlank(message = "El título es obligatorio")
    private String titulo;

    @NotNull(message = "El estado es obligatorio")
    private EstadoNorma estado;

    @NotNull(message = "La fecha de publicación es obligatoria")
    private LocalDate fechaPublicacion;

    @NotBlank(message = "La fuente oficial es obligatoria")
    private String fuenteOficial;

    @NotBlank(message = "Las rutas del documento son obligatorias")
    private String rutasDocumento;
}
