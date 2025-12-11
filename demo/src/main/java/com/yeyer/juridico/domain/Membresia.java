package com.yeyer.juridico.domain;

import jakarta.persistence.*;
import jakarta.validation.constraints.*;
import java.time.LocalDate;
import lombok.Getter;
import lombok.Setter;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;

@Entity
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class Membresia {
  @Id
  @GeneratedValue(strategy = GenerationType.IDENTITY)
  private Long id;

  @Enumerated(EnumType.STRING)
  @NotNull
  private TipoMembresia tipo;

  @NotNull
  @Min(0)
  private Integer limiteConsultasMes;

  @NotBlank
  private String tiposDocumentosDisponibles;

  @NotNull
  private Boolean activa;

  @NotNull
  private LocalDate vigenciaHasta;
}
