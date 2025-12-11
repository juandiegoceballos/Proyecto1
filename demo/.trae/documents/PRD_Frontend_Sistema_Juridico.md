## 1. Product Overview

Sistema frontend para plataforma jurídica educativa que permite la generación de documentos legales, gestión de normativa y reportes. La interfaz web gestiona autenticación por roles (Rector, Abogado, Administrador) con control de membresías y límites de uso.

El producto resuelve la necesidad de instituciones educativas de generar documentos jurídicos personalizados, acceder a base de conocimiento normativa actualizada y obtener reportes de uso del sistema.

## 2. Core Features

### 2.1 User Roles

| Role          | Registration Method | Core Permissions                                      |
| ------------- | ------------------- | ----------------------------------------------------- |
| Rector        | Email institucional | Generar documentos, ver catálogo, consultar normativa |
| Abogado       | Email institucional | Mismo que Rector + CRUD normativa, crear plantillas   |
| Administrador | Email institucional | Todos los permisos + reportes, gestión completa       |

### 2.2 Feature Module

El sistema frontend consta de las siguientes páginas principales:

1. **Login/Registro**: Formularios de autenticación y registro con validación de email institucional
2. **Dashboard Principal**: Panel de control con acceso rápido según rol y membresía
3. **Catálogo de Plantillas**: Visualización y selección de plantillas jurídicas disponibles
4. **Generador de Documentos**: Formulario dinámico y descarga de documentos PDF/DOCX
5. **Gestión de Normativa**: CRUD completo de referencias normativas (solo Abogado/Admin)
6. **Carga de Anexos**: Upload de archivos complementarios
7. **Reportes**: Visualización de estadísticas (solo Administrador)

### 2.3 Page Details

| Page Name               | Module Name               | Feature description                                                                                                                                     |
| ----------------------- | ------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Login/Registro          | Formulario de registro    | Validar email institucional, seleccionar rol, institución, secretaría y tipo de membresía. Enviar datos a /auth/registro y almacenar token de respuesta |
| Login/Registro          | Formulario de login       | Ingresar credenciales, validar autenticación, redirigir a dashboard según rol                                                                           |
| Dashboard Principal     | Panel de usuario          | Mostrar nombre, rol, institución, estado de membresía y consultas disponibles/mes                                                                       |
| Dashboard Principal     | Navegación por roles      | Mostrar/ocultar menús según rol: Rector (documentos), Abogado (+normativa), Admin (+reportes)                                                           |
| Catálogo de Plantillas  | Lista de plantillas       | Consumir GET /plantillas, mostrar nombre y tipo de documento, permitir selección                                                                        |
| Catálogo de Plantillas  | Filtros y búsqueda        | Filtrar por tipo de documento, buscar por nombre (implementación simple)                                                                                |
| Generador de Documentos | Formulario dinámico       | Generar campos basados en estructuraFormulario de plantilla seleccionada, validar requeridos                                                            |
| Generador de Documentos | Generación y descarga     | Enviar datos a POST /documentos/generar, recibir archivo binario, forzar descarga PDF/DOCX                                                              |
| Gestión de Normativa    | Lista de normas           | Consumir GET /referencias, mostrar título, estado, fecha de publicación                                                                                 |
| Gestión de Normativa    | Formulario CRUD           | Crear/Editar normas con título, estado, fecha, fuente oficial, documentos (URLs separadas por comas)                                                    |
| Gestión de Normativa    | Eliminar normas           | Confirmar eliminación y ejecutar DELETE /referencias/{id}                                                                                               |
| Carga de Anexos         | Upload de archivos        | Formulario con input file, usar FormData para POST /documentos/upload, almacenar token devuelto                                                         |
| Reportes                | Consultas por institución | Consumir GET /reportes/consultas-por-institucion, mostrar tabla con datos                                                                               |
| Reportes                | Temas más consultados     | Consumir GET /reportes/temas-mas-consultados, mostrar gráfico simple con CSS/HTML                                                                       |

## 3. Core Process

### Flujo de Usuario Regular (Rector)

1. Usuario accede a página de login/registro
2. Completa registro con email institucional válido
3. Sistema valida y crea cuenta con membresía por defecto
4. Usuario accede a dashboard principal
5. Navega al catálogo de plantillas
6. Selecciona plantilla y completa formulario dinámico
7. Genera documento y descarga archivo PDF/DOCX
8. Sistema registra consulta y actualiza límite mensual

### Flujo de Usuario Abogado

1. Incluye todos los pasos del Rector
2. Accede a gestión de normativa para crear/actualizar referencias
3. Puede crear nuevas plantillas para el catálogo

### Flujo de Administrador

1. Incluye todos los pasos del Abogado
2. Accede a sección de reportes para ver estadísticas
3. Monitorea uso del sistema por institución y temas

```mermaid
graph TD
    A[Login/Registro] --> B{Autenticación Exitosa}
    B --> C[Dashboard Principal]
    C --> D[Catálogo Plantillas]
    C --> E[Gestión Normativa]
    C --> F[Reportes]
    D --> G[Generador Documentos]
    G --> H[Descarga PDF/DOCX]
    E --> I[CRUD Normativa]
    F --> J[Visualización Reportes]
    
    style A fill:#f9f,stroke:#333,stroke-width:2px
    style H fill:#9f9,stroke:#333,stroke-width:2px
    style F fill:#ff9,stroke:#333,stroke-width:2px
```

## 4. User Interface Design

### 4.1 Design Style

* **Colores primarios**: Azul institucional (#1e40af) y blanco

* **Colores secundarios**: Gris claro (#f3f4f6) y verde éxito (#10b981)

* **Estilo de botones**: Bordes redondeados (border-radius: 0.5rem), sombra sutil

* **Tipografía**: Sans-serif (system-ui, -apple-system), tamaños: 16px base, 14px pequeño, 20px encabezados

* **Layout**: Diseño de tarjetas (card-based) con navegación lateral para desktop

* **Iconos**: Emoji estándar o iconos simples en CSS para mantener minimalismo

### 4.2 Page Design Overview

| Page Name               | Module Name         | UI Elements                                                                                                 |
| ----------------------- | ------------------- | ----------------------------------------------------------------------------------------------------------- |
| Login/Registro          | Formularios         | Centrados en tarjeta blanca, inputs con bordes redondeados, botón principal azul, mensajes de error en rojo |
| Dashboard Principal     | Panel de control    | Grid de tarjetas con estadísticas, navegación lateral azul, header con nombre de usuario y cerrar sesión    |
| Catálogo de Plantillas  | Grid de plantillas  | Tarjetas con sombra hover, preview del documento, badge de tipo, botón de usar en verde                     |
| Generador de Documentos | Formulario dinámico | Inputs generados según tipo (text, date, select), validación en tiempo real, botón generar con spinner      |
| Gestión de Normativa    | Tabla CRUD          | Tabla con filas alternadas, botones de acción pequeños (editar azul, eliminar rojo), formulario modal       |
| Reportes                | Tablas y gráficos   | Tabla simple con bordes, barras de progreso CSS para visualización de datos, colores de categorías          |

### 4.3 Responsiveness

* **Desktop-first**: Diseño optimizado para web

### 4.4 Estado y Almacenamiento

* **Estado de usuario**: Objeto JSON con {id, email, rol, institucion, membresia, consultasRestantes}

  <br />

  <br />

