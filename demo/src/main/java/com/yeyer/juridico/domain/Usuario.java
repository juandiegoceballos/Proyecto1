package com.yeyer.juridico.domain;

import jakarta.persistence.*;
import jakarta.validation.Valid;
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
public class Usuario {
  @Id
  @GeneratedValue(strategy = GenerationType.IDENTITY)
  private Long id;

  @NotBlank
  @Email
  private String emailInstitucional;

  @Enumerated(EnumType.STRING)
  @NotNull
  private Rol rol;

  @NotBlank
  private String institucion;

  @NotBlank
  private String secretaria;

  @OneToOne(cascade = CascadeType.ALL)
  @Valid
  private Membresia membresia;

  @NotNull
  @Min(0)
  private Integer consultasMes;

  @NotNull
  private LocalDate consultasMesResetAt;
}
