package com.yeyer.juridico.dto;

import com.yeyer.juridico.domain.TipoMembresia;

public class PaymentRequest {
  private Long usuarioId;
  private TipoMembresia tipoMembresia;

  public Long getUsuarioId() { return usuarioId; }
  public void setUsuarioId(Long usuarioId) { this.usuarioId = usuarioId; }
  public TipoMembresia getTipoMembresia() { return tipoMembresia; }
  public void setTipoMembresia(TipoMembresia tipoMembresia) { this.tipoMembresia = tipoMembresia; }
}
