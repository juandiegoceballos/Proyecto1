# 📚 Sistema Jurídico Educativo - Documentación Técnica

## 📋 Tabla de Contenidos

1. [Descripción General](#-descripción-general)
2. [Arquitectura del Sistema](#-arquitectura-del-sistema)
3. [Tecnologías Utilizadas](#-tecnologías-utilizadas)
4. [Modelo de Datos](#-modelo-de-datos)
5. [API REST - Endpoints](#-api-rest---endpoints)
6. [Estructura del Proyecto](#-estructura-del-proyecto)
7. [Funcionalidades Principales](#-funcionalidades-principales)
8. [Instalación y Configuración](#-instalación-y-configuración)
9. [Guía de Uso](#-guía-de-uso)
10. [Seguridad y Roles](#-seguridad-y-roles)

---

## 🎯 Descripción General

El **Sistema Jurídico Educativo** es una aplicación web diseñada para instituciones educativas que necesitan gestionar documentos legales, consultar normativa jurídica y generar reportes estadísticos. El sistema permite a diferentes roles (Rectores, Abogados, Administradores) acceder a funcionalidades específicas según sus necesidades.

### Objetivos del Proyecto

- ✅ Facilitar la generación de documentos legales mediante plantillas predefinidas
- ✅ Centralizar referencias normativas del sector educativo
- ✅ Gestionar membresías institucionales con límites de consulta
- ✅ Generar reportes estadísticos de uso del sistema
- ✅ Permitir la carga y gestión de documentos anexos

### Alcance

El sistema cubre:
- Gestión de usuarios con diferentes roles
- Catálogo de plantillas de documentos jurídicos
- Base de datos de normativa educativa
- Sistema de membresías con límites de consulta
- Generación de reportes administrativos
- Carga y gestión de archivos anexos

---

## 🏗️ Arquitectura del Sistema

### Arquitectura General

```mermaid
graph TB
    subgraph "Frontend - Cliente Web"
        A[HTML/CSS/JavaScript]
        B[Fetch API]
    end
    
    subgraph "Backend - Spring Boot"
        C[Controllers REST]
        D[Services]
        E[Repositories JPA]
    end
    
    subgraph "Persistencia"
        F[(PostgreSQL Database)]
        G[File System - Uploads]
    end
    
    A --> B
    B -->|HTTP/JSON| C
    C --> D
    D --> E
    E --> F
    D --> G
```

### Patrón de Arquitectura

El proyecto implementa una **arquitectura en capas** (Layered Architecture):

1. **Capa de Presentación (Frontend)**
   - HTML5 para estructura
   - CSS3 para estilos
   - JavaScript Vanilla para lógica de cliente
   - Comunicación vía Fetch API

2. **Capa de Controladores (REST API)**
   - Controllers de Spring Boot
   - Endpoints RESTful
   - Validación de entrada
   - Manejo de CORS

3. **Capa de Lógica de Negocio (Services)**
   - Servicios con lógica de negocio
   - Validaciones de roles
   - Procesamiento de datos

4. **Capa de Acceso a Datos (Repositories)**
   - Spring Data JPA
   - Repositorios para cada entidad
   - Consultas personalizadas

5. **Capa de Persistencia**
   - PostgreSQL para datos estructurados
   - Sistema de archivos para documentos

---

## 💻 Tecnologías Utilizadas

### Backend

| Tecnología | Versión | Propósito |
|------------|---------|-----------|
| **Java** | 23 | Lenguaje de programación principal |
| **Spring Boot** | 3.5.8 | Framework de aplicación |
| **Spring Data JPA** | 3.5.8 | Persistencia y ORM |
| **Spring Web** | 3.5.8 | API REST |
| **Spring Validation** | 3.5.8 | Validación de datos |
| **PostgreSQL** | Latest | Base de datos relacional |
| **Lombok** | Latest | Reducción de código boilerplate |
| **Apache PDFBox** | 2.0.30 | Generación de PDFs |
| **Apache POI** | 5.2.5 | Procesamiento de documentos Office |
| **Gradle** | Latest | Gestión de dependencias y build |

### Frontend

| Tecnología | Propósito |
|------------|-----------|
| **HTML5** | Estructura de páginas |
| **CSS3** | Estilos y diseño responsive |
| **JavaScript (ES6+)** | Lógica de cliente |
| **Fetch API** | Comunicación HTTP |
| **Canvas API** | Gráficos y visualizaciones |

### Base de Datos

- **PostgreSQL 15+**: Base de datos relacional principal
- **JPA/Hibernate**: ORM para mapeo objeto-relacional
- **DDL Auto-update**: Actualización automática de esquema

---

## 🗄️ Modelo de Datos

### Diagrama Entidad-Relación

```mermaid
erDiagram
    USUARIO ||--o| MEMBRESIA : tiene
    USUARIO {
        Long id PK
        String emailInstitucional
        String rol
        String institucion
        String secretaria
        Integer consultasMes
        LocalDate consultasMesResetAt
    }
    
    MEMBRESIA {
        Long id PK
        String tipo
        Integer limiteConsultasMes
        LocalDate vigenciaHasta
        Boolean activa
    }
    
    PLANTILLA {
        Long id PK
        String nombre
        String tipoDocumento
        String estructuraFormulario
    }
    
    REFERENCIA_NORMATIVA {
        Long id PK
        String titulo
        String tipo
        String contenido
        String url
        LocalDate fechaPublicacion
        String estado
    }
    
    REPORTE {
        Long id PK
        String tipo
        String datos
        LocalDateTime fechaGeneracion
    }
    
    PAGO {
        Long id PK
        Long usuarioId
        String tipoMembresia
        BigDecimal monto
        LocalDateTime fechaPago
    }
    
    CONSULTA_REGISTRO {
        Long id PK
        Long usuarioId
        String tema
        LocalDateTime fecha
    }
    
    DOCUMENTO_ANEXO {
        Long id PK
        String nombre
        String rutaArchivo
        String tipoArchivo
        Long tamano
        LocalDateTime fechaCarga
    }
```

### Descripción de Entidades

#### 👤 Usuario
Representa a los usuarios del sistema (Rectores, Abogados, Administradores).

**Atributos principales:**
- `emailInstitucional`: Email único del usuario
- `rol`: RECTOR, ABOGADO, ADMINISTRADOR
- `institucion`: Nombre de la institución educativa
- `secretaria`: Secretaría a la que pertenece
- `consultasMes`: Contador de consultas del mes actual
- `consultasMesResetAt`: Fecha de reinicio del contador

#### 💳 Membresía
Define el tipo de suscripción y límites de uso.

**Tipos de Membresía:**
- **GRATUITA**: 20 consultas/mes
- **INSTITUCIONAL**: 2,000 consultas/mes
- **PREMIUM**: 10,000 consultas/mes

#### 📋 Plantilla
Plantillas de documentos jurídicos predefinidas.

**Atributos:**
- `nombre`: Nombre descriptivo de la plantilla
- `tipoDocumento`: Categoría del documento
- `estructuraFormulario`: JSON con la estructura del formulario

#### ⚖️ Referencia Normativa
Base de conocimiento de normativa educativa.

**Estados:**
- `VIGENTE`: Norma actualmente válida
- `DEROGADA`: Norma que ya no aplica

#### 📊 Reporte
Reportes estadísticos del sistema.

**Tipos:**
- `CONSULTAS_POR_INSTITUCION`: Estadísticas por institución
- `TEMAS_MAS_CONSULTADOS`: Temas más buscados

---

## 🔌 API REST - Endpoints

### Base URL
```
http://localhost:8080
```

### Autenticación

#### POST `/auth/registro`
Registra un nuevo usuario en el sistema.

**Request Body:**
```json
{
  "emailInstitucional": "usuario@universidad.edu",
  "rol": "RECTOR",
  "institucion": "Universidad Nacional",
  "secretaria": "Secretaría de Educación",
  "tipoMembresia": "GRATUITA"
}
```

**Response:** `200 OK`
```json
{
  "id": 1,
  "emailInstitucional": "usuario@universidad.edu",
  "rol": "RECTOR",
  "institucion": "Universidad Nacional",
  "secretaria": "Secretaría de Educación",
  "membresia": {
    "tipo": "GRATUITA",
    "limiteConsultasMes": 20,
    "vigenciaHasta": "2025-12-10",
    "activa": true
  },
  "consultasMes": 0
}
```

---

### Usuarios

#### GET `/usuarios/{id}`
Obtiene información de un usuario específico.

**Headers:**
- `X-User-Id`: ID del usuario autenticado

**Response:** `200 OK`

#### GET `/usuarios`
Lista todos los usuarios del sistema.

**Response:** `200 OK` - Array de usuarios

---

### Plantillas

#### GET `/plantillas`
Obtiene el catálogo completo de plantillas.

**Response:** `200 OK`
```json
[
  {
    "id": 1,
    "nombre": "Resolución Rectoral",
    "tipoDocumento": "Resolución",
    "estructuraFormulario": "{...}"
  }
]
```

#### POST `/plantillas/crear`
Crea una nueva plantilla de documento.

**Headers:**
- `X-User-Id`: ID del usuario (debe ser ABOGADO o ADMINISTRADOR)

**Request Body:**
```json
{
  "nombre": "Acta de Consejo",
  "tipoDocumento": "Acta",
  "estructuraFormulario": "{\"campos\": [...]}"
}
```

#### PUT `/plantillas/{id}`
Actualiza una plantilla existente.

#### DELETE `/plantillas/{id}?userId={userId}`
Elimina una plantilla (requiere rol ABOGADO o ADMINISTRADOR).

---

### Referencias Normativas

#### GET `/referencias`
Lista todas las referencias normativas.

**Response:** `200 OK`
```json
[
  {
    "id": 1,
    "titulo": "Ley General de Educación",
    "tipo": "Ley",
    "contenido": "...",
    "url": "https://...",
    "fechaPublicacion": "2023-01-15",
    "estado": "VIGENTE"
  }
]
```

#### GET `/referencias/{id}`
Obtiene una referencia específica.

#### POST `/referencias`
Crea una nueva referencia normativa (requiere rol ABOGADO).

**Request Body:**
```json
{
  "titulo": "Decreto 1234",
  "tipo": "Decreto",
  "contenido": "Texto completo...",
  "url": "https://ejemplo.com",
  "fechaPublicacion": "2024-05-20",
  "estado": "VIGENTE"
}
```

#### PUT `/referencias/{id}`
Actualiza una referencia normativa.

#### DELETE `/referencias/{id}?userId={userId}`
Elimina una referencia normativa.

---

### Documentos

#### POST `/documentos/generar`
Genera un documento PDF a partir de una plantilla.

**Request Body:**
```json
{
  "plantillaId": 1,
  "userId": 1,
  "datos": {
    "numeroResolucion": "001-2024",
    "fecha": "2024-12-10",
    "asunto": "Aprobación de proyecto"
  }
}
```

**Response:** `200 OK` - Archivo PDF (blob)

#### POST `/api/documentos/upload`
Sube un documento anexo al servidor.

**Request:** `multipart/form-data`
- `file`: Archivo a subir

**Response:** `200 OK`
```json
{
  "id": 1,
  "nombre": "documento.pdf",
  "rutaArchivo": "/uploads/documento.pdf",
  "tipoArchivo": "application/pdf",
  "tamano": 102400,
  "fechaCarga": "2024-12-10T10:30:00"
}
```

#### GET `/api/documentos`
Lista todos los documentos cargados.

---

### Reportes

#### GET `/reportes/consultas-por-institucion`
Genera reporte de consultas agrupadas por institución.

**Headers:**
- `X-User-Id`: ID del usuario (debe ser ADMINISTRADOR)

**Response:** `200 OK`
```json
{
  "tipo": "CONSULTAS_POR_INSTITUCION",
  "datos": "{\"Universidad Nacional\": 150, \"Instituto Técnico\": 89}",
  "fechaGeneracion": "2024-12-10T15:30:00"
}
```

#### GET `/reportes/temas-mas-consultados`
Genera reporte de temas más consultados.

**Headers:**
- `X-User-Id`: ID del usuario (debe ser ADMINISTRADOR)

**Response:** `200 OK`
```json
{
  "tipo": "TEMAS_MAS_CONSULTADOS",
  "datos": "{\"Resoluciones\": 200, \"Actas\": 150, \"Oficios\": 100}",
  "fechaGeneracion": "2024-12-10T15:30:00"
}
```

---

### Pagos

#### POST `/pagos/registrar`
Registra un pago y actualiza la membresía del usuario.

**Request Body:**
```json
{
  "usuarioId": 1,
  "tipoMembresia": "PREMIUM",
  "monto": 500.00
}
```

**Response:** `200 OK` - Usuario actualizado con nueva membresía

---

## 📁 Estructura del Proyecto

```
demo/
├── frontend/                      # Aplicación Frontend
│   ├── css/                       # Estilos CSS
│   │   ├── common.css            # Estilos comunes
│   │   ├── auth.css              # Estilos de autenticación
│   │   └── dashboard.css         # Estilos del dashboard
│   ├── js/                        # Scripts JavaScript
│   │   ├── api.js                # Módulo de comunicación con API
│   │   ├── auth.js               # Lógica de autenticación
│   │   ├── utils.js              # Utilidades generales
│   │   ├── dashboard.js          # Lógica del dashboard
│   │   ├── plantillas.js         # Gestión de plantillas
│   │   ├── normativa.js          # Gestión de normativa
│   │   ├── reportes.js           # Visualización de reportes
│   │   └── anexos.js             # Gestión de anexos
│   ├── index.html                # Página de login/registro
│   ├── dashboard.html            # Panel principal
│   ├── plantillas.html           # Gestión de plantillas
│   ├── normativa.html            # Gestión de normativa
│   ├── reportes.html             # Visualización de reportes
│   └── anexos.html               # Gestión de anexos
│
├── src/
│   ├── main/
│   │   ├── java/com/yeyer/juridico/
│   │   │   ├── controller/       # Controladores REST
│   │   │   │   ├── AuthController.java
│   │   │   │   ├── UsuarioController.java
│   │   │   │   ├── PlantillaController.java
│   │   │   │   ├── ReferenciaNormativaController.java
│   │   │   │   ├── ReporteController.java
│   │   │   │   ├── PagosController.java
│   │   │   │   └── DocumentoUploadController.java
│   │   │   │
│   │   │   ├── service/          # Servicios de negocio
│   │   │   │   ├── UserService.java
│   │   │   │   ├── PlantillaService.java
│   │   │   │   ├── ReferenciaNormativaService.java
│   │   │   │   ├── ReporteService.java
│   │   │   │   ├── MembresiaService.java
│   │   │   │   └── DocumentoService.java
│   │   │   │
│   │   │   ├── domain/           # Entidades del dominio
│   │   │   │   ├── Usuario.java
│   │   │   │   ├── Membresia.java
│   │   │   │   ├── Plantilla.java
│   │   │   │   ├── ReferenciaNormativa.java
│   │   │   │   ├── Reporte.java
│   │   │   │   ├── Pago.java
│   │   │   │   ├── ConsultaRegistro.java
│   │   │   │   ├── DocumentoAnexo.java
│   │   │   │   ├── Rol.java (enum)
│   │   │   │   ├── TipoMembresia.java (enum)
│   │   │   │   ├── TipoReporte.java (enum)
│   │   │   │   └── EstadoNorma.java (enum)
│   │   │   │
│   │   │   ├── repository/       # Repositorios JPA
│   │   │   │   ├── UsuarioRepository.java
│   │   │   │   ├── PlantillaRepository.java
│   │   │   │   ├── ReferenciaNormativaRepository.java
│   │   │   │   ├── ReporteRepository.java
│   │   │   │   ├── PagoRepository.java
│   │   │   │   ├── ConsultaRegistroRepository.java
│   │   │   │   └── DocumentoAnexoRepository.java
│   │   │   │
│   │   │   └── util/             # Utilidades
│   │   │       └── DocumentConversionService.java
│   │   │
│   │   └── resources/
│   │       └── application.properties  # Configuración
│   │
│   └── test/                     # Tests unitarios
│
├── uploads/                      # Directorio de archivos subidos
├── build.gradle                  # Configuración de Gradle
├── gradlew                       # Gradle Wrapper (Unix)
├── gradlew.bat                   # Gradle Wrapper (Windows)
└── settings.gradle               # Configuración del proyecto
```

---

## ⚙️ Funcionalidades Principales

### 1. 🔐 Gestión de Usuarios y Autenticación

**Características:**
- Registro de nuevos usuarios con validación de email
- Login mediante email institucional
- Gestión de roles (RECTOR, ABOGADO, ADMINISTRADOR)
- Asociación automática de membresía al registrarse

**Flujo de Registro:**
```mermaid
sequenceDiagram
    participant U as Usuario
    participant F as Frontend
    participant B as Backend
    participant DB as Database
    
    U->>F: Completa formulario de registro
    F->>B: POST /auth/registro
    B->>B: Valida datos
    B->>DB: Crea usuario y membresía
    DB-->>B: Usuario creado
    B-->>F: Usuario con membresía
    F-->>U: Redirige a dashboard
```

---

### 2. 📋 Gestión de Plantillas

**Características:**
- Catálogo de plantillas de documentos jurídicos
- Creación de nuevas plantillas (ABOGADO, ADMINISTRADOR)
- Edición y eliminación de plantillas existentes
- Estructura de formulario en formato JSON

**Tipos de Documentos:**
- Resoluciones Rectorales
- Actas de Consejo
- Oficios
- Circulares
- Contratos
- Convenios

---

### 3. ⚖️ Base de Conocimiento Normativa

**Características:**
- Repositorio de normativa educativa
- Búsqueda y filtrado de referencias
- Gestión exclusiva para rol ABOGADO
- Estados: VIGENTE / DEROGADA
- Enlaces a fuentes oficiales

**Tipos de Normativa:**
- Leyes
- Decretos
- Resoluciones
- Circulares
- Directivas

---

### 4. 📄 Generación de Documentos

**Características:**
- Generación de PDFs a partir de plantillas
- Formularios dinámicos según estructura de plantilla
- Descarga automática de documentos generados
- Registro de consultas para estadísticas

**Proceso:**
1. Usuario selecciona plantilla
2. Completa formulario dinámico
3. Sistema genera PDF con datos
4. Descarga automática
5. Se registra la consulta

---

### 5. 📊 Sistema de Reportes

**Características:**
- Reportes exclusivos para ADMINISTRADOR
- Consultas por institución
- Temas más consultados
- Visualización con gráficos (Canvas)
- Tablas detalladas con rankings

**Visualizaciones:**
- Gráficos de barras para consultas por institución
- Gráficos de pastel para temas consultados
- Tablas con estadísticas detalladas

---

### 6. 💳 Sistema de Membresías

**Características:**
- Tres niveles de membresía
- Límites de consultas mensuales
- Renovación automática de contador
- Registro de pagos
- Actualización de membresía

**Límites:**
| Tipo | Consultas/Mes | Precio |
|------|---------------|--------|
| GRATUITA | 20 | Gratis |
| INSTITUCIONAL | 2,000 | $200 |
| PREMIUM | 10,000 | $500 |

---

### 7. 📎 Gestión de Anexos

**Características:**
- Carga de documentos complementarios
- Soporte para múltiples formatos
- Almacenamiento en servidor
- Listado de documentos cargados
- Metadatos (nombre, tipo, tamaño, fecha)

---

## 🚀 Instalación y Configuración

### Requisitos Previos

#### Software Necesario:
- ✅ **Java JDK 23** o superior
- ✅ **PostgreSQL 15** o superior
- ✅ **Gradle 8.x** (incluido en el proyecto vía Gradle Wrapper)
- ✅ **Navegador web moderno** (Chrome, Firefox, Edge)

#### Verificar Instalaciones:
```bash
# Verificar Java
java -version

# Verificar PostgreSQL
psql --version
```

---

### Paso 1: Configurar Base de Datos

#### 1.1 Crear Base de Datos

```sql
-- Conectar a PostgreSQL
psql -U postgres

-- Crear base de datos
CREATE DATABASE juridico_db;

-- Salir
\q
```

#### 1.2 Configurar Credenciales

Editar `src/main/resources/application.properties`:

```properties
# Configuración de Base de Datos
spring.datasource.url=jdbc:postgresql://localhost:5432/juridico_db
spring.datasource.driver-class-name=org.postgresql.Driver
spring.datasource.username=postgres
spring.datasource.password=TU_CONTRASEÑA_AQUI

# JPA/Hibernate
spring.jpa.hibernate.ddl-auto=update
spring.jpa.show-sql=false
spring.jpa.properties.hibernate.dialect=org.hibernate.dialect.PostgreSQLDialect

# Puerto del servidor
server.port=8080

# Almacenamiento de archivos
storage.location=uploads
```

> ⚠️ **Importante:** Cambiar `TU_CONTRASEÑA_AQUI` por tu contraseña de PostgreSQL

---

### Paso 2: Compilar el Proyecto

#### Windows:
```powershell
# Navegar al directorio del proyecto
cd c:\Users\juand\Desktop\demo\demo

# Compilar con Gradle
.\gradlew build
```

#### Linux/Mac:
```bash
# Navegar al directorio del proyecto
cd /path/to/demo

# Compilar con Gradle
./gradlew build
```

---

### Paso 3: Ejecutar el Backend

#### Windows:
```powershell
.\gradlew bootRun
```

#### Linux/Mac:
```bash
./gradlew bootRun
```

**Salida esperada:**
```
  .   ____          _            __ _ _
 /\\ / ___'_ __ _ _(_)_ __  __ _ \ \ \ \
( ( )\___ | '_ | '_| | '_ \/ _` | \ \ \ \
 \\/  ___)| |_)| | | | | || (_| |  ) ) ) )
  '  |____| .__|_| |_|_| |_\__, | / / / /
 =========|_|==============|___/=/_/_/_/
 :: Spring Boot ::                (v3.5.8)

...
Started JuridicoApplication in 5.234 seconds
```

El backend estará disponible en: `http://localhost:8080`

---

### Paso 4: Abrir el Frontend

#### Opción 1: Servidor Local (Recomendado)

Usar un servidor HTTP local para evitar problemas de CORS:

```powershell
# Con Python 3
cd frontend
python -m http.server 3000

# Con Node.js (npx)
npx http-server frontend -p 3000
```

Abrir navegador en: `http://localhost:3000`

#### Opción 2: Abrir Directamente

Abrir `frontend/index.html` directamente en el navegador.

> ⚠️ **Nota:** Algunos navegadores pueden bloquear peticiones AJAX desde archivos locales.

---

### Paso 5: Verificar Instalación

#### 5.1 Probar Backend

```bash
# Verificar que el servidor responde
curl http://localhost:8080/usuarios

# Debería retornar: []
```

#### 5.2 Probar Frontend

1. Abrir `http://localhost:3000` (o el archivo HTML)
2. Ir a la pestaña "Registrarse"
3. Completar el formulario
4. Si el registro es exitoso, la instalación está correcta

---

## 📖 Guía de Uso

### 1. Registro e Inicio de Sesión

#### Registrar Nuevo Usuario

1. Abrir la aplicación en el navegador
2. Hacer clic en "Registrarse"
3. Completar el formulario:
   - **Email**: Usar formato institucional (ej: `rector@universidad.edu`)
   - **Rol**: Seleccionar según función
   - **Institución**: Nombre de la institución educativa
   - **Secretaría**: Secretaría a la que pertenece
   - **Membresía**: Seleccionar tipo de plan
4. Hacer clic en "Registrarse"
5. El sistema redirigirá automáticamente al dashboard

#### Iniciar Sesión

1. En la pestaña "Iniciar Sesión"
2. Ingresar el email institucional
3. Hacer clic en "Iniciar Sesión"
4. Acceso al dashboard

---

### 2. Dashboard Principal

El dashboard muestra:
- **Información del usuario**: Email, rol, institución
- **Estadísticas rápidas**:
  - Consultas restantes del mes
  - Fecha de vencimiento de membresía
  - Plantillas disponibles
- **Accesos rápidos** a las funcionalidades principales

---

### 3. Gestión de Plantillas

#### Ver Catálogo de Plantillas

1. Ir a "📋 Plantillas" en el menú
2. Ver lista de plantillas disponibles
3. Cada plantilla muestra:
   - Nombre
   - Tipo de documento
   - Botones de acción

#### Crear Nueva Plantilla (ABOGADO/ADMINISTRADOR)

1. Hacer clic en "➕ Nueva Plantilla"
2. Completar formulario:
   - **Nombre**: Nombre descriptivo
   - **Tipo de Documento**: Categoría
   - **Estructura**: JSON con campos del formulario
3. Guardar

**Ejemplo de Estructura:**
```json
{
  "campos": [
    {
      "nombre": "numeroResolucion",
      "tipo": "text",
      "label": "Número de Resolución",
      "requerido": true
    },
    {
      "nombre": "fecha",
      "tipo": "date",
      "label": "Fecha",
      "requerido": true
    }
  ]
}
```

#### Generar Documento

1. Seleccionar plantilla
2. Completar formulario dinámico
3. Hacer clic en "Generar PDF"
4. El documento se descargará automáticamente

---

### 4. Gestión de Normativa (ABOGADO)

#### Agregar Nueva Referencia

1. Ir a "⚖️ Normativa"
2. Hacer clic en "➕ Nueva Referencia"
3. Completar:
   - **Título**: Nombre de la norma
   - **Tipo**: Ley, Decreto, Resolución, etc.
   - **Contenido**: Texto completo o resumen
   - **URL**: Enlace a fuente oficial
   - **Fecha de Publicación**
   - **Estado**: VIGENTE o DEROGADA
4. Guardar

#### Buscar Normativa

1. Usar el campo de búsqueda
2. Filtrar por tipo o estado
3. Ver detalles de cada referencia

---

### 5. Reportes Estadísticos (ADMINISTRADOR)

#### Ver Reportes

1. Ir a "📊 Reportes"
2. El sistema carga automáticamente:
   - **Consultas por Institución**: Gráfico de barras y tabla
   - **Temas Más Consultados**: Gráfico de pastel y tabla
3. Revisar estadísticas detalladas

**Información Mostrada:**
- Total de instituciones
- Total de consultas
- Tipos de documentos
- Rankings por uso

---

### 6. Gestión de Anexos

#### Cargar Documento

1. Ir a "📎 Anexos"
2. Hacer clic en "Seleccionar Archivo"
3. Elegir archivo del sistema
4. Hacer clic en "Subir Documento"
5. El archivo se almacenará en el servidor

#### Ver Documentos Cargados

1. La lista muestra todos los documentos
2. Información visible:
   - Nombre del archivo
   - Tipo
   - Tamaño
   - Fecha de carga

---

## 🔒 Seguridad y Roles

### Sistema de Roles

El sistema implementa **control de acceso basado en roles (RBAC)**:

#### 🎓 RECTOR
**Permisos:**
- ✅ Ver plantillas
- ✅ Generar documentos
- ✅ Cargar anexos
- ✅ Ver su información de membresía
- ❌ Gestionar normativa
- ❌ Ver reportes

#### ⚖️ ABOGADO
**Permisos:**
- ✅ Todos los permisos de RECTOR
- ✅ Crear/editar/eliminar plantillas
- ✅ Gestionar referencias normativas
- ❌ Ver reportes administrativos

#### 👨‍💼 ADMINISTRADOR
**Permisos:**
- ✅ Todos los permisos de ABOGADO
- ✅ Ver reportes estadísticos
- ✅ Acceso completo al sistema

---

### Validaciones de Seguridad

#### Backend
```java
// Ejemplo de validación de rol en controlador
@GetMapping("/reportes/consultas-por-institucion")
public ResponseEntity<Reporte> consultasPorInstitucion(
    @RequestHeader("X-User-Id") Long userId
) {
    Usuario u = userService.obtener(userId).orElseThrow();
    if (!(u.getRol() == Rol.ADMINISTRADOR))
        return ResponseEntity.status(403).build();
    return ResponseEntity.ok(reporteService.generarConsultasPorInstitucion());
}
```

#### Frontend
```javascript
// Validación de rol en JavaScript
function hasRole(requiredRole) {
    const auth = getAuthState();
    return auth && auth.user && auth.user.rol === requiredRole;
}

// Ocultar elementos según rol
function updateUIRole(userRole) {
    document.querySelectorAll('[data-role]').forEach(element => {
        const requiredRole = element.getAttribute('data-role');
        if (userRole !== requiredRole) {
            element.style.display = 'none';
        }
    });
}
```

---

### Autenticación

El sistema usa un mecanismo simple de autenticación mediante **headers HTTP**:

```javascript
// Header personalizado en cada petición
headers: {
    'X-User-Id': userId,
    'Content-Type': 'application/json'
}
```

> ⚠️ **Nota de Seguridad:** Este es un sistema educativo. En producción se recomienda:
> - Implementar JWT (JSON Web Tokens)
> - Usar HTTPS
> - Agregar encriptación de contraseñas
> - Implementar rate limiting
> - Agregar CSRF protection

---

## 📊 Flujos de Trabajo Principales

### Flujo: Generar Documento

```mermaid
sequenceDiagram
    participant U as Usuario
    participant F as Frontend
    participant B as Backend
    participant DB as Database
    
    U->>F: Selecciona plantilla
    F->>B: GET /plantillas
    B->>DB: Consulta plantilla
    DB-->>B: Datos de plantilla
    B-->>F: Plantilla con estructura
    F->>F: Renderiza formulario dinámico
    U->>F: Completa formulario
    U->>F: Click "Generar PDF"
    F->>B: POST /documentos/generar
    B->>B: Valida límite de consultas
    B->>B: Genera PDF
    B->>DB: Registra consulta
    B-->>F: Archivo PDF (blob)
    F->>F: Descarga automática
    F-->>U: Documento descargado
```

---

### Flujo: Actualizar Membresía

```mermaid
sequenceDiagram
    participant U as Usuario
    participant F as Frontend
    participant B as Backend
    participant DB as Database
    
    U->>F: Selecciona nueva membresía
    U->>F: Confirma pago
    F->>B: POST /pagos/registrar
    B->>DB: Registra pago
    B->>DB: Actualiza membresía
    B->>DB: Reinicia contador consultas
    DB-->>B: Usuario actualizado
    B-->>F: Datos actualizados
    F-->>U: Confirmación de upgrade
```

---

## 🎨 Interfaz de Usuario

### Características de Diseño

- **Responsive Design**: Adaptable a diferentes tamaños de pantalla
- **Tema Moderno**: Colores profesionales y diseño limpio
- **Iconos Emoji**: Interfaz amigable y visual
- **Feedback Visual**: Mensajes de éxito/error claros
- **Navegación Intuitiva**: Menú de navegación persistente

### Paleta de Colores

```css
:root {
    --primary-color: #2563eb;      /* Azul principal */
    --success-color: #10b981;      /* Verde éxito */
    --danger-color: #ef4444;       /* Rojo error */
    --warning-color: #f59e0b;      /* Amarillo advertencia */
    --background-color: #f3f4f6;   /* Fondo gris claro */
    --text-color: #1f2937;         /* Texto oscuro */
}
```

---

## 🧪 Testing

### Pruebas Recomendadas

#### 1. Pruebas de Registro
- Registrar usuario con datos válidos
- Intentar registrar con email duplicado
- Validar creación automática de membresía

#### 2. Pruebas de Plantillas
- Crear plantilla como ABOGADO
- Intentar crear como RECTOR (debe fallar)
- Generar documento desde plantilla
- Verificar descarga de PDF

#### 3. Pruebas de Límites
- Consumir todas las consultas de membresía GRATUITA
- Verificar bloqueo al exceder límite
- Actualizar a membresía superior
- Verificar reinicio de contador

#### 4. Pruebas de Reportes
- Acceder como ADMINISTRADOR
- Verificar datos en gráficos
- Validar tablas de estadísticas

---

## 🔧 Troubleshooting

### Problemas Comunes

#### 1. Error de Conexión a Base de Datos

**Síntoma:**
```
Connection refused: localhost:5432
```

**Solución:**
- Verificar que PostgreSQL esté corriendo
- Verificar credenciales en `application.properties`
- Verificar que la base de datos exista

```bash
# Verificar servicio PostgreSQL
# Windows
services.msc

# Linux
sudo systemctl status postgresql
```

---

#### 2. Error CORS en Frontend

**Síntoma:**
```
Access to fetch at 'http://localhost:8080' from origin 'null' has been blocked by CORS policy
```

**Solución:**
- Usar un servidor HTTP local (no abrir archivo directamente)
- Verificar que el backend tenga `@CrossOrigin` configurado

---

#### 3. Puerto 8080 en Uso

**Síntoma:**
```
Port 8080 is already in use
```

**Solución:**
```powershell
# Windows - Encontrar proceso
netstat -ano | findstr :8080
taskkill /PID <PID> /F

# Linux/Mac
lsof -i :8080
kill -9 <PID>
```

O cambiar el puerto en `application.properties`:
```properties
server.port=8081
```

---

#### 4. Gradle Build Falla

**Síntoma:**
```
Could not resolve dependencies
```

**Solución:**
```bash
# Limpiar y reconstruir
./gradlew clean build --refresh-dependencies
```

---

## 📚 Referencias y Recursos

### Documentación Oficial

- [Spring Boot Documentation](https://spring.io/projects/spring-boot)
- [Spring Data JPA](https://spring.io/projects/spring-data-jpa)
- [PostgreSQL Documentation](https://www.postgresql.org/docs/)
- [Gradle User Guide](https://docs.gradle.org/current/userguide/userguide.html)

### Tutoriales Útiles

- [Building REST APIs with Spring Boot](https://spring.io/guides/tutorials/rest/)
- [JPA Entity Relationships](https://www.baeldung.com/jpa-entities)
- [JavaScript Fetch API](https://developer.mozilla.org/en-US/docs/Web/API/Fetch_API)

---

## 👥 Información del Proyecto

### Autor
**Juan David** - Estudiante

### Propósito
Proyecto académico para demostrar:
- Desarrollo Full Stack
- Arquitectura en capas
- API REST
- Persistencia con JPA
- Frontend con JavaScript Vanilla

### Fecha
Diciembre 2024

### Versión
1.0.0

---

## 📝 Notas Finales

### Mejoras Futuras

1. **Seguridad**
   - Implementar JWT para autenticación
   - Agregar encriptación de contraseñas
   - HTTPS en producción

2. **Funcionalidades**
   - Sistema de notificaciones
   - Historial de documentos generados
   - Búsqueda avanzada de normativa
   - Exportación de reportes a Excel/PDF

3. **UI/UX**
   - Modo oscuro
   - Internacionalización (i18n)
   - Accesibilidad (ARIA)
   - Progressive Web App (PWA)

4. **Performance**
   - Caché de plantillas
   - Paginación de resultados
   - Lazy loading de imágenes
   - Compresión de respuestas

---

## 📞 Soporte

Para preguntas o problemas:
- Revisar la sección de [Troubleshooting](#-troubleshooting)
- Consultar la documentación de [API REST](#-api-rest---endpoints)
- Verificar los logs del servidor en consola

---

**¡Gracias por usar el Sistema Jurídico Educativo!** 🎓⚖️
