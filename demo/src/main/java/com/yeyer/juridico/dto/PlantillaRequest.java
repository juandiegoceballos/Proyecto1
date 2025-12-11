package com.yeyer.juridico.dto;

import lombok.Data;

@Data
public class PlantillaRequest {
    private Long userId;
    private String nombre;
    private String tipoDocumento;
    private String estructuraFormulario;
}
