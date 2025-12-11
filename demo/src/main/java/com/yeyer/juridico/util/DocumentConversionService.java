package com.yeyer.juridico.util;

import org.apache.pdfbox.pdmodel.PDDocument;
import org.apache.pdfbox.pdmodel.PDPage;
import org.apache.pdfbox.pdmodel.PDPageContentStream;
import org.apache.pdfbox.pdmodel.font.PDType1Font;
import org.apache.poi.xwpf.usermodel.XWPFDocument;
import org.apache.poi.xwpf.usermodel.XWPFParagraph;
import org.apache.poi.xwpf.usermodel.XWPFRun;
import org.springframework.stereotype.Service;
import java.io.ByteArrayOutputStream;

@Service
public class DocumentConversionService {
  /**
   * Convierte texto plano en un documento PDF básico.
   *
   * Escribe el contenido en una página con fuente Helvetica y lo devuelve como arreglo de bytes.
   *
   * @param text contenido textual a convertir
   * @return bytes del documento PDF generado
   * @throws IllegalStateException si ocurre un error durante la generación del PDF
   */
  public byte[] toPdf(String text) {
    try (PDDocument doc = new PDDocument(); ByteArrayOutputStream out = new ByteArrayOutputStream()) {
      PDPage page = new PDPage();
      doc.addPage(page);
      PDPageContentStream cs = new PDPageContentStream(doc, page);
      cs.beginText();
      cs.setFont(PDType1Font.HELVETICA, 12);
      cs.newLineAtOffset(50, 700);
      
      String safeText = text == null ? "" : text;
      String[] lines = safeText.split("\n");
      
      for (String line : lines) {
        // PDFBox no soporta caracteres de control o nulos en showText
        String cleanLine = line.replaceAll("[\\r\\t]", " ");
        cs.showText(cleanLine);
        cs.newLineAtOffset(0, -15); // Mover hacia abajo 15 unidades
      }
      
      cs.endText();
      cs.close();
      doc.save(out);
      return out.toByteArray();
    } catch (Exception e) {
      throw new IllegalStateException("Error PDF", e);
    }
  }

  /**
   * Convierte texto plano en un documento DOCX básico.
   *
   * Crea un documento Word con un párrafo que contiene el texto indicado y devuelve sus bytes.
   *
   * @param text contenido textual a convertir
   * @return bytes del documento DOCX generado
   * @throws IllegalStateException si ocurre un error durante la generación del DOCX
   */
  public byte[] toDocx(String text) {
    try (XWPFDocument doc = new XWPFDocument(); ByteArrayOutputStream out = new ByteArrayOutputStream()) {
      XWPFParagraph p = doc.createParagraph();
      XWPFRun run = p.createRun();
      run.setText(text == null ? "" : text);
      doc.write(out);
      return out.toByteArray();
    } catch (Exception e) {
      throw new IllegalStateException("Error DOCX", e);
    }
  }
}
