## 1. Architecture design

```mermaid
graph TD
    A[User Browser] --> B[HTML/CSS/JS Frontend]
    B --> C[JavaScript Modules]
    C --> D[API REST Backend]
    
    subgraph "Frontend Layer"
        B
        C --> E[Auth Module]
        C --> F[Document Generator]
        C --> G[Normativa Manager]
        C --> H[File Upload]
        C --> I[Reports Viewer]
    end
    
    subgraph "Service Layer"
        D --> J[AuthController]
        D --> K[PlantillaController]
        D --> L[ReferenciaNormativaController]
        D --> M[ReporteController]
        D --> N[DocumentoUploadController]
    end
    
    subgraph "Storage Layer"
        O[localStorage] --> E
        O --> F
        O --> G
    end
```

## 2. Technology Description

- **Frontend**: HTML5 + CSS3 + JavaScript ES6+
- **HTTP Client**: Axios para llamadas API
- **Build Tool**: None (vanilla JS)
- **Backend**: API REST Java Spring Boot (existente)
- **Storage**: localStorage para estado del cliente
- **File Handling**: FormData para uploads, Blob para descargas

## 3. Route definitions

| Route | Purpose |
|-------|---------|
| /index.html | Página principal y login |
| /dashboard.html | Dashboard principal según rol |
| /plantillas.html | Catálogo de plantillas |
| /generador.html | Formulario dinámico y generación de documentos |
| /normativa.html | Gestión CRUD de normativa |
| /anexos.html | Carga y gestión de archivos adjuntos |
| /reportes.html | Visualización de reportes estadísticos |

## 4. API definitions

### 4.1 Authentication APIs

**POST /auth/registro**
```javascript
// Request
{
  emailInstitucional: string,
  rol: 'Rector' | 'Abogado' | 'Administrador',
  institucion: string,
  secretaria: string,
  tipoMembresia: 'Gratuita' | 'Institucional' | 'Premium'
}

// Response
{
  id: string,
  emailInstitucional: string,
  rol: string,
  institucion: string,
  secretaria: string,
  membresia: {
    tipo: string,
    consultasRestantes: number,
    fechaVencimiento: string
  },
  token: string
}
```

**GET /usuarios/{id}**
```javascript
// Response
{
  id: string,
  emailInstitucional: string,
  rol: string,
  institucion: string,
  secretaria: string,
  membresia: {
    tipo: string,
    consultasRestantes: number,
    fechaVencimiento: string
  }
}
```

### 4.2 Document Generation APIs

**GET /plantillas**
```javascript
// Response
[
  {
    id: string,
    nombre: string,
    tipoDocumento: string,
    estructuraFormulario: {
      // JSON dinámico con definición de campos
    }
  }
]
```

**POST /plantillas/crear**
```javascript
// Request
{
  userId: string,
  nombre: string,
  tipoDocumento: string,
  estructuraFormulario: object
}
```

**POST /documentos/generar**
```javascript
// Request
{
  userId: string,
  plantillaId: string,
  format: 'PDF' | 'DOCX',
  datos: {
    // Datos del formulario dinámico
  }
}

// Response: Blob (archivo binario)
```

### 4.3 Normativa Management APIs

**GET /referencias**
```javascript
// Response
[
  {
    id: string,
    titulo: string,
    estado: 'Vigente' | 'Derogada' | 'Modificada',
    fechaPublicacion: string,
    fuenteOficial: string,
    documentos: string // URLs separadas por comas
  }
]
```

**POST /referencias**
```javascript
// Request
{
  userId: string,
  titulo: string,
  estado: string,
  fechaPublicacion: string,
  fuenteOficial: string,
  documentos: string // URLs separadas por comas
}
```

### 4.4 File Upload APIs

**POST /documentos/upload**
```javascript
// Request: FormData con archivo
const formData = new FormData();
formData.append('file', fileInput.files[0]);

// Response
{
  id: string,
  nombreArchivo: string,
  tipoArchivo: string,
  tamaño: number,
  tokenAcceso: string, // Ruta opaca para futuras referencias
  fechaCarga: string
}
```

### 4.5 Reports APIs

**GET /reportes/consultas-por-institucion**
```javascript
// Headers: X-User-Id: {adminId}
// Response
{
  tipo: "consultas-por-institucion",
  datos: {
    // JSON string con array de instituciones y conteos
  },
  fechaGeneracion: string
}
```

**GET /reportes/temas-mas-consultados**
```javascript
// Headers: X-User-Id: {adminId}
// Response
{
  tipo: "temas-mas-consultados",
  datos: {
    // JSON string con array de temas y frecuencias
  },
  fechaGeneracion: string
}
```

## 5. Frontend Module Architecture

```mermaid
graph TD
    A[index.html] --> B[js/auth.js]
    A --> C[js/utils.js]
    
    D[dashboard.html] --> E[js/dashboard.js]
    D --> C
    
    F[plantillas.html] --> G[js/plantillas.js]
    F --> C
    
    H[generador.html] --> I[js/generador.js]
    H --> C
    
    J[normativa.html] --> K[js/normativa.js]
    J --> C
    
    L[anexos.html] --> M[js/anexos.js]
    L --> C
    
    N[reportes.html] --> O[js/reportes.js]
    N --> C
    
    C --> P[API Service Layer]
    P --> Q[Axios HTTP Client]
```

## 6. State Management

### 6.1 localStorage Schema
```javascript
// User Authentication State
const authState = {
  token: string,
  user: {
    id: string,
    email: string,
    rol: 'Rector' | 'Abogado' | 'Administrador',
    institucion: string,
    secretaria: string,
    membresia: {
      tipo: string,
      consultasRestantes: number,
      fechaVencimiento: string
    }
  },
  timestamp: number // Para validar expiración
}

// Document Generation Cache
const documentCache = {
  plantillaId: string,
  formData: object,
  timestamp: number
}
```

### 6.2 Authentication Flow
```javascript
// checkAuth() function
function checkAuth() {
  const authData = localStorage.getItem('auth');
  if (!authData) return false;
  
  const { token, user, timestamp } = JSON.parse(authData);
  const isExpired = Date.now() - timestamp > 24 * 60 * 60 * 1000; // 24 horas
  
  if (isExpired) {
    localStorage.removeItem('auth');
    return false;
  }
  
  return { token, user };
}
```

## 7. Security Implementation

### 7.1 Role-Based Access Control
```javascript
// Role checking functions
function hasRole(requiredRole) {
  const auth = checkAuth();
  if (!auth) return false;
  
  const roles = ['Rector', 'Abogado', 'Administrador'];
  const userRoleIndex = roles.indexOf(auth.user.rol);
  const requiredRoleIndex = roles.indexOf(requiredRole);
  
  return userRoleIndex >= requiredRoleIndex;
}

function showElementForRoles(elementId, allowedRoles) {
  const element = document.getElementById(elementId);
  const auth = checkAuth();
  
  if (!auth || !allowedRoles.includes(auth.user.rol)) {
    element.style.display = 'none';
  } else {
    element.style.display = 'block';
  }
}
```

### 7.2 Membership Validation
```javascript
// Check membership limits
function canGenerateDocument() {
  const auth = checkAuth();
  if (!auth) return false;
  
  const { consultasRestantes, fechaVencimiento } = auth.user.membresia;
  const isExpired = new Date(fechaVencimiento) < new Date();
  
  return consultasRestantes > 0 && !isExpired;
}
```

## 8. File Handling Implementation

### 8.1 Document Download
```javascript
// Download binary document
async function downloadDocument(blob, filename) {
  const url = window.URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.style.display = 'none';
  a.href = url;
  a.download = filename;
  
  document.body.appendChild(a);
  a.click();
  
  window.URL.revokeObjectURL(url);
  document.body.removeChild(a);
}
```

### 8.2 File Upload
```javascript
// Upload file with FormData
async function uploadFile(file) {
  const formData = new FormData();
  formData.append('file', file);
  
  const response = await axios.post('/documentos/upload', formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
      'Authorization': `Bearer ${getToken()}`
    }
  });
  
  return response.data;
}
```