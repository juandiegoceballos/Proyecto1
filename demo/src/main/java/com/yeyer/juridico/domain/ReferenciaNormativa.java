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
public class ReferenciaNormativa {
  @Id
  @GeneratedValue(strategy = GenerationType.IDENTITY)
  private Long id;

  @NotBlank
  private String titulo;

  @Enumerated(EnumType.STRING)
  @NotNull
  private EstadoNorma estado;

  @NotNull
  private LocalDate fechaPublicacion;

  @NotBlank
  private String fuenteOficial;

  @Column(length = 2000)
  @Size(max = 2000)
  private String rutasDocumento;
}
