# 🎓 Sistema Jurídico Educativo
## Resumen Ejecutivo para Presentación

---

## 📌 Información del Proyecto

**Nombre:** Sistema Jurídico Educativo  
**Autor:** Juan David  
**Fecha:** Diciembre 2024  
**Tipo:** Aplicación Web Full Stack  
**Propósito:** Proyecto Académico

---

## 🎯 ¿Qué es este proyecto?

Un sistema web diseñado para **instituciones educativas** que permite:

✅ **Generar documentos legales** automáticamente usando plantillas  
✅ **Consultar normativa educativa** centralizada  
✅ **Gestionar membresías** con límites de uso  
✅ **Generar reportes estadísticos** de uso del sistema  
✅ **Cargar y organizar documentos** anexos  

---

## 🏗️ Arquitectura Técnica

### Stack Tecnológico

**Backend:**
- ☕ Java 23
- 🍃 Spring Boot 3.5.8
- 🐘 PostgreSQL
- 📦 Gradle

**Frontend:**
- 🌐 HTML5 / CSS3
- ⚡ JavaScript (Vanilla)
- 🎨 Diseño Responsive

**Comunicación:**
- 🔄 API REST
- 📡 JSON
- 🌍 HTTP/CORS

---

## 📊 Modelo de Datos Simplificado

```
┌─────────────┐       ┌──────────────┐
│   USUARIO   │──────▶│  MEMBRESÍA   │
├─────────────┤       ├──────────────┤
│ • Email     │       │ • Tipo       │
│ • Rol       │       │ • Límite     │
│ • Instituc. │       │ • Vigencia   │
└─────────────┘       └──────────────┘

┌──────────────┐      ┌───────────────┐
│  PLANTILLA   │      │  REFERENCIA   │
├──────────────┤      ├───────────────┤
│ • Nombre     │      │ • Título      │
│ • Tipo Doc.  │      │ • Tipo Norma  │
│ • Estructura │      │ • Estado      │
└──────────────┘      └───────────────┘
```

---

## 👥 Sistema de Roles

### 🎓 RECTOR
- Ver plantillas
- Generar documentos
- Cargar anexos

### ⚖️ ABOGADO
- Todo lo de RECTOR +
- Gestionar plantillas
- Gestionar normativa

### 👨‍💼 ADMINISTRADOR
- Todo lo de ABOGADO +
- Ver reportes estadísticos
- Acceso completo

---

## 💳 Tipos de Membresía

| Tipo | Consultas/Mes | Precio |
|------|---------------|--------|
| 🆓 **GRATUITA** | 20 | Gratis |
| 🏢 **INSTITUCIONAL** | 2,000 | $200 |
| ⭐ **PREMIUM** | 10,000 | $500 |

---

## 🔌 API REST - Endpoints Principales

### Autenticación
```http
POST /auth/registro          # Registrar usuario
```

### Plantillas
```http
GET  /plantillas             # Listar plantillas
POST /plantillas/crear       # Crear plantilla
PUT  /plantillas/{id}        # Actualizar
DELETE /plantillas/{id}      # Eliminar
```

### Documentos
```http
POST /documentos/generar     # Generar PDF
POST /api/documentos/upload  # Subir archivo
GET  /api/documentos         # Listar archivos
```

### Referencias Normativas
```http
GET  /referencias            # Listar normativa
POST /referencias            # Crear referencia
PUT  /referencias/{id}       # Actualizar
DELETE /referencias/{id}     # Eliminar
```

### Reportes (Solo ADMINISTRADOR)
```http
GET /reportes/consultas-por-institucion
GET /reportes/temas-mas-consultados
```

---

## 🚀 Cómo Ejecutar el Proyecto

### 1️⃣ Configurar Base de Datos

```sql
CREATE DATABASE juridico_db;
```

Editar `application.properties`:
```properties
spring.datasource.url=jdbc:postgresql://localhost:5432/juridico_db
spring.datasource.username=postgres
spring.datasource.password=TU_PASSWORD
```

### 2️⃣ Ejecutar Backend

```bash
# Windows
.\gradlew bootRun

# Linux/Mac
./gradlew bootRun
```

### 3️⃣ Abrir Frontend

```bash
# Con Python
cd frontend
python -m http.server 3000

# Con Node.js
npx http-server frontend -p 3000
```

Abrir: `http://localhost:3000`

---

## 📱 Funcionalidades Principales

### 1. Registro e Inicio de Sesión
- Registro con email institucional
- Selección de rol y membresía
- Login simple por email

### 2. Dashboard
- Estadísticas de uso
- Consultas restantes
- Accesos rápidos

### 3. Gestión de Plantillas
- Catálogo de plantillas
- Crear/editar/eliminar (ABOGADO)
- Formularios dinámicos

### 4. Generación de Documentos
- Seleccionar plantilla
- Completar formulario
- Descargar PDF automáticamente

### 5. Base de Normativa
- Repositorio de leyes/decretos
- Búsqueda y filtrado
- Gestión por ABOGADO

### 6. Reportes Estadísticos
- Consultas por institución
- Temas más consultados
- Gráficos interactivos
- Solo para ADMINISTRADOR

---

## 🔒 Seguridad

### Validación de Roles
```java
// Backend - Ejemplo
if (!(usuario.getRol() == Rol.ADMINISTRADOR))
    return ResponseEntity.status(403).build();
```

```javascript
// Frontend - Ejemplo
function hasRole(requiredRole) {
    return auth.user.rol === requiredRole;
}
```

### Autenticación
- Header personalizado: `X-User-Id`
- Validación en cada endpoint
- Control de acceso por rol

---

## 📈 Flujo de Trabajo: Generar Documento

```
1. Usuario selecciona plantilla
   ↓
2. Sistema carga estructura del formulario
   ↓
3. Usuario completa datos
   ↓
4. Sistema valida límite de consultas
   ↓
5. Backend genera PDF con datos
   ↓
6. Se registra la consulta
   ↓
7. Usuario descarga documento
```

---

## 💡 Características Destacadas

### ✨ Técnicas
- ✅ Arquitectura en capas (Layered)
- ✅ Patrón MVC
- ✅ API RESTful
- ✅ ORM con JPA/Hibernate
- ✅ Validaciones Jakarta
- ✅ CORS habilitado
- ✅ Lombok para código limpio

### 🎨 Interfaz
- ✅ Diseño responsive
- ✅ Gráficos con Canvas API
- ✅ Feedback visual
- ✅ Navegación intuitiva
- ✅ Iconos emoji

---

## 📊 Estadísticas del Proyecto

### Líneas de Código (Aproximado)
- **Backend Java:** ~2,000 líneas
- **Frontend JS:** ~1,500 líneas
- **HTML/CSS:** ~1,000 líneas
- **Total:** ~4,500 líneas

### Archivos Principales
- **Controladores:** 7 archivos
- **Servicios:** 7 archivos
- **Entidades:** 12 archivos
- **Páginas HTML:** 8 archivos
- **Scripts JS:** 10 archivos

---

## 🎓 Conceptos Aplicados

### Backend
- ✅ Spring Boot Framework
- ✅ Dependency Injection
- ✅ JPA Repositories
- ✅ REST Controllers
- ✅ Service Layer Pattern
- ✅ Entity Relationships
- ✅ Data Validation

### Frontend
- ✅ Fetch API
- ✅ Async/Await
- ✅ DOM Manipulation
- ✅ Event Handling
- ✅ Local Storage
- ✅ Dynamic Forms
- ✅ Canvas Graphics

### Base de Datos
- ✅ Diseño relacional
- ✅ Normalización
- ✅ Foreign Keys
- ✅ Cascading Operations
- ✅ Indexes

---

## 🔧 Herramientas Utilizadas

| Categoría | Herramienta |
|-----------|-------------|
| **IDE** | VS Code / IntelliJ IDEA |
| **Control de Versiones** | Git |
| **Build Tool** | Gradle |
| **Base de Datos** | PostgreSQL + pgAdmin |
| **Testing API** | Postman / cURL |
| **Browser DevTools** | Chrome DevTools |

---

## 📚 Documentación Entregable

### Archivos Incluidos

1. **DOCUMENTACION_PROYECTO.md**
   - Documentación técnica completa (100+ páginas)
   - Arquitectura detallada
   - API Reference completa
   - Guía de instalación paso a paso
   - Troubleshooting

2. **RESUMEN_EJECUTIVO.md** (este archivo)
   - Resumen para presentación
   - Puntos clave
   - Diagramas simplificados

3. **Código Fuente Completo**
   - Backend Spring Boot
   - Frontend HTML/CSS/JS
   - Configuraciones

---

## 🎯 Objetivos de Aprendizaje Cumplidos

✅ Desarrollo Full Stack completo  
✅ Implementación de API REST  
✅ Persistencia con base de datos relacional  
✅ Arquitectura en capas  
✅ Control de acceso basado en roles  
✅ Generación de documentos PDF  
✅ Visualización de datos con gráficos  
✅ Manejo de archivos (upload)  
✅ Validaciones frontend y backend  
✅ Diseño responsive  

---

## 🚀 Posibles Mejoras Futuras

### Seguridad
- 🔐 JWT para autenticación
- 🔒 Encriptación de contraseñas
- 🛡️ Rate limiting
- 🔑 OAuth2 integration

### Funcionalidades
- 📧 Sistema de notificaciones por email
- 📜 Historial de documentos generados
- 🔍 Búsqueda avanzada con filtros
- 📊 Más tipos de reportes
- 💾 Exportación a Excel

### UI/UX
- 🌙 Modo oscuro
- 🌍 Internacionalización (i18n)
- ♿ Accesibilidad mejorada
- 📱 Progressive Web App (PWA)
- 🎨 Temas personalizables

### Performance
- ⚡ Caché de datos
- 📄 Paginación
- 🖼️ Lazy loading
- 🗜️ Compresión de respuestas

---

## 📞 Información de Contacto

**Estudiante:** Juan David  
**Proyecto:** Sistema Jurídico Educativo  
**Curso:** [Nombre del Curso]  
**Profesor:** [Nombre del Profesor]  
**Fecha de Entrega:** Diciembre 2024  

---

## 🏆 Conclusión

Este proyecto demuestra la capacidad de:

1. **Diseñar** una arquitectura de software escalable
2. **Implementar** una aplicación full stack completa
3. **Integrar** múltiples tecnologías modernas
4. **Aplicar** buenas prácticas de desarrollo
5. **Documentar** de manera profesional

El sistema es **funcional**, **escalable** y está listo para ser **demostrado** o **desplegado** en un entorno de producción con las mejoras de seguridad apropiadas.

---

**¡Gracias por revisar este proyecto!** 🎓⚖️

---

## 📸 Capturas de Pantalla

> **Nota:** Las capturas de pantalla se pueden agregar ejecutando la aplicación y tomando screenshots de:
> - Página de login/registro
> - Dashboard principal
> - Gestión de plantillas
> - Generación de documentos
> - Reportes con gráficos
> - Gestión de normativa

---

## 🎬 Demo en Vivo

### Pasos para Demostración

1. **Mostrar Login/Registro**
   - Registrar nuevo usuario
   - Mostrar validaciones

2. **Dashboard**
   - Mostrar información del usuario
   - Estadísticas de membresía

3. **Plantillas**
   - Listar plantillas disponibles
   - Crear nueva plantilla (como ABOGADO)

4. **Generar Documento**
   - Seleccionar plantilla
   - Completar formulario
   - Descargar PDF

5. **Normativa**
   - Agregar referencia normativa
   - Buscar y filtrar

6. **Reportes**
   - Mostrar gráficos de consultas
   - Explicar estadísticas

7. **Backend**
   - Mostrar estructura de código
   - Explicar endpoints en Postman

---

**Fin del Resumen Ejecutivo**
