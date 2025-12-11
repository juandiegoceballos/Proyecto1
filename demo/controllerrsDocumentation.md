# DOCUMENTACIÓN TÉCNICA DE ENDPOINTS (API REST)

**OBJETIVO DE LA IA:** Implementar la lógica de negocio completa y las validaciones de seguridad para todos los siguientes endpoints de la API REST, respetando el patrón DDD (Controller -> Service -> Repository) y las reglas de negocio del INSTRUCTION.md (Roles y Membresías).

A continuación, se detalla la documentación completa de los endpoints expuestos por los controladores del sistema, alineada con los requisitos funcionales (RF-01 a RF-60) y las reglas de negocio implementadas.

---

### 1. 🌐 AuthController
Ruta Base: `/auth` Contexto: Gestión de acceso inicial y registro de usuarios (RF-01, RF-02).

| URL (MÉTODO) | Propósito | DTOs de Entrada/Salida | Permisos / Reglas |
| :--- | :--- | :--- | :--- |
| **POST /registro** | Registrar un nuevo usuario en el sistema. | Request: RegistrationRequest (emailInstitucional, rol, institucion, secretaria, tipoMembresia). Response: Usuario (Objeto creado). | **Público**. Requiere validación de dominio de correo institucional válido. Crea membresía por defecto. |

### 2. 🌐 UsuarioController
Ruta Base: `/usuarios` Contexto: Consulta de información de usuarios y estado de cuenta.

| URL (MÉTODO) | Propósito | DTOs de Entrada/Salida | Permisos / Reglas |
| :--- | :--- | :--- | :--- |
| **GET /{id}** | Obtener detalles de un usuario específico. | Request: id (PathVariable). Response: Usuario (Detalle completo con membresía). | **Público / Autenticado**. Permite verificar el estado de la membresía y consumo de cuotas. |

### 3. 🌐 PagosController
Ruta Base: `/pagos` Contexto: Gestión de pagos y actualización de membresías (RF-04).

| URL (MÉTODO) | Propósito | DTOs de Entrada/Salida | Permisos / Reglas |
| :--- | :--- | :--- | :--- |
| **POST /registrar** | Registrar un pago y actualizar la membresía del usuario. | Request: PaymentRequest (usuarioId, tipoMembresia). Response: Usuario (Actualizado). | **Público / Sistema**. Actualiza automáticamente la vigencia y límites de la membresía (RF-04). |

### 4. 🌐 PlantillaController
Ruta Base: `/plantillas` Contexto: Gestión de catálogo y generación de documentos jurídicos (RF-20, RF-21, RF-23, RF-60).

| URL (MÉTODO) | Propósito | DTOs de Entrada/Salida | Permisos / Reglas |
| :--- | :--- | :--- | :--- |
| **GET /** | Listar el catálogo de plantillas disponibles. | Request: N/A. Response: List<Plantilla> . | **Público**. Acceso general al catálogo (RF-20). |
| **POST /crear** | Crear una nueva plantilla en el catálogo. | Request: PlantillaRequest (userId, nombre, tipoDocumento, estructuraFormulario). Response: Plantilla . | **Restringido**. Solo ABOGADO o ADMINISTRADOR. |
| **POST /documentos/generar** | Generar y descargar un documento (PDF/DOCX). | Request: GenerateDocumentRequest (userId, plantillaId, format). **Response: byte[] (Archivo binario)**. | **Validado**. Requiere userId válido. **Verifica membresía activa y cuota disponible**. Registra la consulta (RF-60). |

### 5. 🌐 ReferenciaNormativaController
Ruta Base: `/referencias` Contexto: Base de conocimiento legal y actualización normativa (RF-30, RF-31).

| URL (MÉTODO) | Propósito | DTOs de Entrada/Salida | Permisos / Reglas |
| :--- | :--- | :--- | :--- |
| **GET /** | Listar todas las referencias normativas. | Request: N/A. Response: List<ReferenciaNormativa> . | **Público**. Acceso general a la base de conocimiento. |
| **GET /{id}** | Consultar detalle de una norma específica. | Request: id (PathVariable). Response: ReferenciaNormativa . | **Público**. Detalle de norma. |
| **POST /** | Registrar una nueva norma jurídica. | Request: ReferenciaRequest (userId, titulo, estado, etc.). Response: ReferenciaNormativa . | **Restringido**. Solo ABOGADO o ADMINISTRADOR. |
| **PUT /{id}** | Actualizar una norma existente. | Request: id (PathVariable), ReferenciaRequest . Response: ReferenciaNormativa . | **Restringido**. Solo ABOGADO o ADMINISTRADOR. |
| **DELETE /{id}** | Eliminar una norma del sistema. | Request: id (PathVariable), userId (RequestParam). Response: void (204 No Content). | **Restringido**. Solo ABOGADO o ADMINISTRADOR. |

### 6. 🌐 ReporteController
Ruta Base: `/reportes` Contexto: Analítica y reportes de uso del sistema (RF-60).

| URL (MÉTODO) | Propósito | DTOs de Entrada/Salida | Permisos / Reglas |
| :--- | :--- | :--- | :--- |
| **GET /consultas-por-institucion** | Reporte de consultas agrupadas por institución. | Request: Header X-User-Id . Response: Reporte (JSON String en datos ). | **Exclusivo**. Solo ADMINISTRADOR. (RF-60a) |
| **GET /temas-mas-consultados** | Reporte de tipos de documentos más generados. | Request: Header X-User-Id . Response: Reporte (JSON String en datos ). | **Exclusivo**. Solo ADMINISTRADOR. (RF-60c) |

### 7. 🌐 DocumentoUploadController
Ruta Base: `/documentos` Contexto: Carga y gestión de archivos adjuntos generales (Anexos).

| URL (MÉTODO) | Propósito | DTOs de Entrada/Salida | Permisos / Reglas |
| :--- | :--- | :--- | :--- |
| **POST /upload** | Subir un archivo al servidor. | Request: file (MultipartFile). Response: DocumentoAnexo (solo metadatos y ruta opaca). | **Público**. Almacena el archivo en un sistema externo y devuelve la ruta opaca a la DB. |
| **GET /** | Listar documentos cargados. | Request: N/A. Response: List<DocumentoAnexo> . | **Público**. Lista todos los anexos (solo metadatos). |