package com.yeyer.juridico.domain;

import jakarta.persistence.*;
import jakarta.validation.constraints.*;
import java.time.LocalDateTime;
import lombok.Getter;
import lombok.Setter;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;

//detecta que es una entidad
@Entity
//obtener datos de las clases
@Getter
//modificar una variable
@Setter
//genera un constructor automaticamente
@NoArgsConstructor
@AllArgsConstructor

public class Reporte {
  @Id
  @GeneratedValue(strategy = GenerationType.IDENTITY)
  private Long id;

  @Enumerated(EnumType.STRING)
  @NotNull
  private TipoReporte tipo;

  @NotNull
  private LocalDateTime generadoEn;

  @Column(length = 4000)
  @NotBlank
  @Size(max = 4000)
  private String datos;
}
