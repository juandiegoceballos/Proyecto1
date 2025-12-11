# CONTEXTO DE CÓDIGO DEL PROYECTO: Software Jurídico Educativo (Revisión de Alcance)

El proyecto es una API RESTful que implementa un sistema jurídico educativo. A continuación, se detallan las funcionalidades y requisitos específicos extraídos de las fuentes.

---

## STACK TÉCNICO Y PATRÓN DE DISEÑO 🛠️

| Componente | Especificación |
| :--- | :--- |
| **Lenguaje/Framework** | [cite_start]Java (Spring Boot) [cite: 28] |
| **Patrón de Diseño** | [cite_start]Dominio (DDD - Domain-Driven Design) [cite: 27] |
| **Restricciones** | [cite_start]No usar Docker [cite: 29] |
| **Calidad** | [cite_start]Código Limpio, Buenas Prácticas POO, Programación Funcional [cite: 30, 31, 32] |

---

## REQUISITOS FUNCIONALES CLAVE (RF-XX) 🚀

Los requisitos se agrupan por la funcionalidad principal:

### [cite_start]1. Funcionalidad 1: Gestión de Usuarios y Membresías [cite: 1, 2]

| ID | Requisito Detallado |
| :--- | :--- |
| **RF-01** | [cite_start]El sistema debe permitir el registro de usuarios tipo **Rector, Abogado y Administrador** mediante formulario web con **validación de correo institucional**[cite: 3]. |
| **RF-02** | [cite_start]El sistema debe asociar cada usuario a una **institución educativa** y una **secretaría de educación**[cite: 4]. |
| **RF-03** | [cite_start]El sistema debe permitir definir tipos de **membresía (gratuita, institucional, premium)** con límites de uso (número de consultas/mes, tipos de documentos disponibles)[cite: 5]. [cite_start]*Nota: Las membresías deben estar quemadas (mocked) para la selección*[cite: 5]. |
| **RF-04** | [cite_start]El sistema debe registrar **pagos de membresía** y **actualizar el estado de vigencia automáticamente**[cite: 6]. |

### [cite_start]2. Funcionalidad 3: Generación y Edición de Documentos Jurídicos [cite: 7, 8]

| ID | Requisito Detallado |
| :--- | :--- |
| **RF-20** | [cite_start]El sistema debe ofrecer un **catálogo de plantillas jurídicas educativas** (p.ej. acto administrativo de matrícula)[cite: 10]. |
| **RF-21** | [cite_start]El usuario debe poder seleccionar una plantilla y **completar un formulario estructurado** (datos de la institución, estudiante, fechas, etc.)[cite: 11]. |
| **RF-23** | [cite_start]El sistema debe permitir descargar el documento en al menos dos formatos: **PDF y DOCX**[cite: 12]. |

### [cite_start]3. Funcionalidad 4: Gestión de Base de Conocimiento y Actualización Normativa [cite: 13, 14]

| ID | Requisito Detallado |
| :--- | :--- |
| **RF-30** | [cite_start]El sistema debe permitir a usuarios **Abogado/Administrador** registrar nuevas normas, conceptos, jurisprudencias y documentos de referencia[cite: 17]. |
| **RF-30 (Documentos)** | En el apartado de documentos, se recibirán como **links (rutas-strings)**. [cite_start]Si son más de uno, se organizarán **separados por comas**[cite: 18]. |
| **RF-31** | [cite_start]Cada norma registrada debe tener: **estado (vigente/derogada/modificada)**, **fecha de publicación**, y **fuente oficial**[cite: 19]. |

### [cite_start]4. Funcionalidad 7: Reportes y Analítica [cite: 20, 21]

| ID | Requisito Detallado |
| :--- | :--- |
| **RF-60** | [cite_start]El sistema debe generar reportes para **Administradores** sobre[cite: 22]: |
| **RF-60 (a)** | [cite_start]Número de consultas por institución[cite: 23]. |
| **RF-60 (c)** | [cite_start]Temas jurídicos más consultados[cite: 24]. |

---

## 🔍 ANÁLISIS DEL AGENTE DE CODIFICACIÓN (Verificación)

**INSTRUCCIÓN:** El agente de codificación debe validar si los siguientes requisitos están alineados con el contexto de código existente, prestando especial atención a la gestión de membresías quemadas y el formato de documentos.

### A. Verificación de Entidades/Dominio

| Entidad Implícita | Relevancia en el Contexto |
| :--- | :--- |
| **Usuario** | Requerido por RF-01 y RF-02 (Rector, Abogado, Administrador, Institución, Secretaría). |
| **Membresia** | Requerido por RF-03 y RF-04 (Tipos: Gratuita, Institucional, Premium, Límites de uso). |
| **Plantilla** | Requerido por RF-20 y RF-21 (Catálogo y formulario). |
| **ReferenciaNormativa** | Requerido por RF-30 y RF-31 (Estado, Fuente Oficial, Links separados por comas). |

### B. Mapeo de Requisitos de Alto Nivel

| Funcionalidad | Puntos Clave para el Código | Verificación de Lógica de Mocking |
| :--- | :--- | :--- |
| **F1 (Gestión)** | Autenticación con validación de dominio de correo (RF-01). Lógica para la actualización de vigencia por pagos (RF-04). | Los tipos de membresía (Gratuita, Institucional, Premium) deben ser **valores quemados (hardcoded/mocked)** en el servicio o enumeración, según RF-03. |
| **F3 (Documentos)** | Implementación de la librería para exportación a **PDF/DOCX** (RF-23). El Service debe manejar la lógica del formulario estructurado (RF-21). | No se requiere IA para la *generación* aquí, solo para el manejo del formulario y la exportación de plantillas. |
| **F4 (Conocimiento)** | Implementación de CRUD/Endpoints para Abogado/Admin. Modelado de un campo de **rutas de documento (links)** que pueda almacenar múltiples URLs **separadas por comas** (RF-30). | Lógica de estado `vigente/derogada/modificada` crucial para búsquedas futuras (RF-31). |
| **F7 (Reportes)** | Endpoints específicos para roles Administrador que consulten métricas de uso (RF-60). | La fuente de datos para reportes (número de consultas) debe ser la persistencia de las interacciones. |