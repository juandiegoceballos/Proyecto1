package com.yeyer.juridico.dto;

import com.yeyer.juridico.domain.TipoMembresia;
import com.yeyer.juridico.domain.Rol;

public class RegistrationRequest {
  private String emailInstitucional;
  private Rol rol;
  private String institucion;
  private String secretaria;
  private TipoMembresia tipoMembresia;

  public String getEmailInstitucional() { return emailInstitucional; }
  public void setEmailInstitucional(String emailInstitucional) { this.emailInstitucional = emailInstitucional; }
  public Rol getRol() { return rol; }
  public void setRol(Rol rol) { this.rol = rol; }
  public String getInstitucion() { return institucion; }
  public void setInstitucion(String institucion) { this.institucion = institucion; }
  public String getSecretaria() { return secretaria; }
  public void setSecretaria(String secretaria) { this.secretaria = secretaria; }
  public TipoMembresia getTipoMembresia() { return tipoMembresia; }
  public void setTipoMembresia(TipoMembresia tipoMembresia) { this.tipoMembresia = tipoMembresia; }
}
