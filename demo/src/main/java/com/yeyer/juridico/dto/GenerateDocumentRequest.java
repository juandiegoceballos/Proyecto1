package com.yeyer.juridico.dto;

import lombok.Data;
import java.util.Map;

@Data
public class GenerateDocumentRequest {
  private Long userId;
  private String format;
  private Long plantillaId;
  private Map<String, String> datos;
}
