// Módulo de API para comunicación con el backend

const API_BASE_URL = 'http://localhost:8080';

/**
 * Realiza una llamada HTTP genérica
 * @param {string} endpoint - Endpoint de la API
 * @param {object} options - Opciones de la petición
 * @returns {Promise} - Respuesta de la API
 */
async function apiCall(endpoint, options = {}) {
    const url = `${API_BASE_URL}${endpoint}`;
    const auth = getAuthState();
    
    // Agregar headers por defecto
    const headers = {
        'Content-Type': 'application/json',
        ...options.headers
    };
    
    // Agregar token de autenticación si existe
    if (auth && auth.user) {
        headers['X-User-Id'] = auth.user.id;
    }
    
    const config = {
        method: options.method || 'GET',
        headers,
        ...options
    };
    
    try {
        const response = await fetch(url, config);
        
        if (!response.ok) {
            let errorMessage = `HTTP ${response.status}`;
            try {
                const errorBody = await response.text();
                if (errorBody) {
                    // Try to parse as JSON if possible, otherwise use text
                    try {
                        const errorJson = JSON.parse(errorBody);
                        errorMessage = errorJson.message || errorJson.error || errorBody;
                    } catch (e) {
                        errorMessage = errorBody;
                    }
                } else {
                    errorMessage += `: ${response.statusText}`;
                }
            } catch (e) {
                errorMessage += `: ${response.statusText}`;
            }
            throw new Error(errorMessage);
        }
        
        // Manejar 204 No Content
        if (response.status === 204) {
            return null;
        }
        
        // Si es una descarga de archivo binario
        if (endpoint.includes('/documentos/generar')) {
            return response.blob();
        }
        
        return response.json();
    } catch (error) {
        console.error('Error en la llamada API:', error);
        throw error;
    }
}

// ===== AUTH API =====

/**
 * Normaliza el objeto usuario para el frontend
 * @param {object} user - Objeto usuario del backend
 * @returns {object} - Usuario normalizado
 */
function normalizeUser(user) {
    if (user && user.membresia) {
        // Map backend vigenciaHasta to frontend fechaVencimiento
        if (user.membresia.vigenciaHasta) {
            user.membresia.fechaVencimiento = user.membresia.vigenciaHasta;
        }
        
        // Calculate consultasRestantes
        const limit = user.membresia.limiteConsultasMes || 0;
        const used = user.consultasMes || 0;
        user.membresia.consultasRestantes = Math.max(0, limit - used);
    }
    return user;
}

/**
 * Registra un nuevo usuario
 * @param {object} userData - Datos del usuario
 * @returns {Promise} - Usuario registrado
 */
async function registerUser(userData) {
    const user = await apiCall('/auth/registro', {
        method: 'POST',
        body: JSON.stringify(userData)
    });
    return normalizeUser(user);
}

/**
 * Inicia sesión con email institucional
 * @param {string} email - Email institucional
 * @returns {Promise} - Usuario autenticado
 */
async function loginUser(email) {
    // Para el login simple, usamos el endpoint de usuarios
    const users = await apiCall('/usuarios');
    const user = users.find(u => u.emailInstitucional === email);
    
    if (!user) {
        throw new Error('Usuario no encontrado');
    }
    
    return normalizeUser(user);
}

/**
 * Obtiene información de un usuario específico
 * @param {string} userId - ID del usuario
 * @returns {Promise} - Datos del usuario
 */
async function getUser(userId) {
    const user = await apiCall(`/usuarios/${userId}`);
    return normalizeUser(user);
}

// ===== PLANTILLAS API =====

/**
 * Obtiene el catálogo de plantillas
 * @returns {Promise} - Lista de plantillas
 */
async function getPlantillas() {
    return apiCall('/plantillas');
}

/**
 * Crea una nueva plantilla
 * @param {object} plantillaData - Datos de la plantilla
 * @returns {Promise} - Plantilla creada
 */
async function createPlantilla(plantillaData) {
    return apiCall('/plantillas/crear', {
        method: 'POST',
        body: JSON.stringify(plantillaData)
    });
}

/**
 * Actualiza una plantilla existente
 * @param {string|number} id - ID de la plantilla
 * @param {object} plantillaData - Datos de la plantilla
 * @returns {Promise} - Plantilla actualizada
 */
async function updatePlantilla(id, plantillaData) {
    return apiCall(`/plantillas/${id}`, {
        method: 'PUT',
        body: JSON.stringify(plantillaData)
    });
}

/**
 * Elimina una plantilla
 * @param {string|number} id - ID de la plantilla
 * @param {string|number} userId - ID del usuario que elimina
 * @returns {Promise} - Confirmación
 */
async function deletePlantilla(id, userId) {
    return apiCall(`/plantillas/${id}?userId=${userId}`, {
        method: 'DELETE'
    });
}

/**
 * Genera un documento a partir de una plantilla
 * @param {object} documentData - Datos para generar el documento
 * @returns {Promise} - Blob del archivo generado
 */
async function generateDocumentAPI(documentData) {
    return apiCall('/documentos/generar', {
        method: 'POST',
        body: JSON.stringify(documentData)
    });
}

// ===== REFERENCIAS API =====

/**
 * Obtiene todas las referencias normativas
 * @returns {Promise} - Lista de referencias
 */
async function getReferencias() {
    return apiCall('/referencias');
}

/**
 * Obtiene una referencia específica
 * @param {string} id - ID de la referencia
 * @returns {Promise} - Referencia
 */
async function getReferencia(id) {
    return apiCall(`/referencias/${id}`);
}

/**
 * Crea una nueva referencia normativa
 * @param {object} referenciaData - Datos de la referencia
 * @returns {Promise} - Referencia creada
 */
async function createReferencia(referenciaData) {
    return apiCall('/referencias', {
        method: 'POST',
        body: JSON.stringify(referenciaData)
    });
}

/**
 * Actualiza una referencia normativa
 * @param {string} id - ID de la referencia
 * @param {object} referenciaData - Datos actualizados
 * @returns {Promise} - Referencia actualizada
 */
async function updateReferencia(id, referenciaData) {
    return apiCall(`/referencias/${id}`, {
        method: 'PUT',
        body: JSON.stringify(referenciaData)
    });
}

/**
 * Elimina una referencia normativa
 * @param {string} id - ID de la referencia
 * @param {string} userId - ID del usuario que la elimina
 * @returns {Promise} - Confirmación
 */
async function deleteReferencia(id, userId) {
    return apiCall(`/referencias/${id}?userId=${userId}`, {
        method: 'DELETE'
    });
}

// ===== DOCUMENTOS API =====

/**
 * Sube un archivo al servidor
 * @param {File} file - Archivo a subir
 * @returns {Promise} - Información del archivo subido
 */
async function uploadDocument(file) {
    const formData = new FormData();
    formData.append('file', file);
    
    return apiCall('/api/documentos/upload', {
        method: 'POST',
        body: formData,
        headers: {
            // No incluir Content-Type para que el navegador lo establezca automáticamente
        }
    });
}

/**
 * Obtiene la lista de documentos
 * @returns {Promise} - Lista de documentos
 */
async function getDocuments() {
    return apiCall('/api/documentos');
}

// ===== REPORTES API =====

/**
 * Obtiene reporte de consultas por institución
 * @param {string} userId - ID del usuario administrador
 * @returns {Promise} - Reporte
 */
async function getReporteConsultasPorInstitucion(userId) {
    return apiCall('/reportes/consultas-por-institucion', {
        headers: {
            'X-User-Id': userId
        }
    });
}

/**
 * Obtiene reporte de temas más consultados
 * @param {string} userId - ID del usuario administrador
 * @returns {Promise} - Reporte
 */
async function getReporteTemasMasConsultados(userId) {
    return apiCall('/reportes/temas-mas-consultados', {
        headers: {
            'X-User-Id': userId
        }
    });
}

// ===== PAGOS API =====

/**
 * Registra un pago y actualiza membresía
 * @param {object} paymentData - Datos del pago
 * @returns {Promise} - Usuario actualizado
 */
async function registrarPago(paymentData) {
    return apiCall('/pagos/registrar', {
        method: 'POST',
        body: JSON.stringify(paymentData)
    });
}

// ===== FUNCIONES AUXILIARES =====

/**
 * Descarga un archivo blob
 * @param {Blob} blob - Archivo blob
 * @param {string} filename - Nombre del archivo
 */
function downloadBlob(blob, filename) {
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

/**
 * Valida el estado de autenticación antes de hacer una llamada
 * @param {boolean} requireAuth - Si requiere autenticación
 * @returns {boolean} - true si puede continuar
 */
function validateAuthState(requireAuth = true) {
    const auth = getAuthState();
    
    if (requireAuth && !auth) {
        window.location.href = 'index.html';
        return false;
    }
    
    return true;
}