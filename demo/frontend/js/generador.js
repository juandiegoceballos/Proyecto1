// Módulo del generador de documentos

let currentPlantilla = null;
let formData = {};

/**
 * Inicializa el generador de documentos
 */
async function initGenerador() {
    // Verificar autenticación
    if (!requireAuth()) {
        return;
    }
    
    const auth = getAuthState();
    if (!auth) return;
    
    // Verificar si puede generar documentos
    if (!canGenerateDocument()) {
        showError('No puede generar documentos. Su membresía ha expirado o no tiene consultas disponibles.');
        setTimeout(() => {
            window.location.href = 'dashboard.html';
        }, 3000);
        return;
    }
    
    // Mostrar información del usuario
    displayUserInfo(auth.user);
    
    // Actualizar interfaz según rol
    updateUIRole(auth.user.rol);
    
    // Obtener ID de plantilla de la URL
    const urlParams = new URLSearchParams(window.location.search);
    const plantillaId = urlParams.get('plantilla');
    
    if (!plantillaId) {
        showError('No se especificó una plantilla');
        setTimeout(() => {
            window.location.href = 'plantillas.html';
        }, 2000);
        return;
    }
    
    // Cargar plantilla
    await loadPlantilla(plantillaId);
    
    // Configurar navegación activa
    setActiveNavigation();
}

/**
 * Carga la plantilla seleccionada
 * @param {number} plantillaId - ID de la plantilla
 */
async function loadPlantilla(plantillaId) {
    try {
        showLoading(true);
        
        // Obtener todas las plantillas y encontrar la seleccionada
        const plantillas = await getPlantillas();
        currentPlantilla = plantillas.find(p => p.id == plantillaId);
        
        if (!currentPlantilla) {
            showError('Plantilla no encontrada');
            setTimeout(() => {
                window.location.href = 'plantillas.html';
            }, 2000);
            return;
        }
        
        // Mostrar información de la plantilla
        displayPlantillaInfo();
        
        // Generar formulario dinámico
        generateDynamicForm();
        
    } catch (error) {
        console.error('Error al cargar plantilla:', error);
        showError('Error al cargar la plantilla');
    } finally {
        showLoading(false);
    }
}

/**
 * Muestra la información de la plantilla
 */
function displayPlantillaInfo() {
    const infoElement = document.getElementById('plantilla-info');
    if (!infoElement || !currentPlantilla) return;
    
    infoElement.innerHTML = `
        <h4>${currentPlantilla.nombre}</h4>
        <p><strong>Tipo:</strong> ${currentPlantilla.tipoDocumento}</p>
        <p><strong>Descripción:</strong> ${currentPlantilla.descripcion || 'Sin descripción'}</p>
    `;
}

/**
 * Genera el formulario dinámico basado en las variables de la plantilla
 */
function generateDynamicForm() {
    const formElement = document.getElementById('document-form');
    if (!formElement || !currentPlantilla) return;
    
    const estructura = currentPlantilla.estructuraFormulario;
    
    // Encontrar todas las variables en formato {{nombre_variable}}
    const regex = /\{\{([^}]+)\}\}/g;
    const matches = [...estructura.matchAll(regex)];
    const variables = [...new Set(matches.map(m => m[1].trim()))]; // Únicos
    
    if (variables.length === 0) {
        formElement.innerHTML = '<p>Esta plantilla no requiere datos adicionales.</p>';
        return;
    }
    
    formElement.innerHTML = variables.map(variable => {
        // Determinar tipo de input básico según el nombre
        let type = 'text';
        if (variable.toLowerCase().includes('fecha')) type = 'date';
        if (variable.toLowerCase().includes('email') || variable.toLowerCase().includes('correo')) type = 'email';
        
        // Formatear etiqueta (reemplazar guiones bajos por espacios y capitalizar)
        const label = variable.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
        
        return `
            <div class="form-group">
                <label for="${variable}">${label}:</label>
                <input type="${type}" id="${variable}" name="${variable}" 
                       required placeholder="Ingrese ${label.toLowerCase()}">
            </div>
        `;
    }).join('');
    
    // Agregar validación en tiempo real
    const inputs = formElement.querySelectorAll('input');
    inputs.forEach(input => {
        input.addEventListener('blur', function() {
            if (this.hasAttribute('required') && !this.value.trim()) {
                this.classList.add('error');
            } else {
                this.classList.remove('error');
            }
        });
    });
}

/**
 * Genera el documento
 * @param {string} format - Formato del documento (PDF o DOCX)
 */
async function generateDocument(format = 'PDF') {
    if (!currentPlantilla) {
        showError('No hay plantilla seleccionada');
        return;
    }
    
    if (!canGenerateDocument()) {
        showError('No puede generar documentos. Su membresía ha expirado o no tiene consultas disponibles.');
        return;
    }
    
    const form = document.getElementById('document-form');
    if (!validateForm(form)) {
        showError('Por favor complete todos los campos requeridos');
        return;
    }
    
    try {
        showLoading(true);
        
        const auth = getAuthState();
        if (!auth) return;
        
        // Obtener datos del formulario
        const formData = getFormData(form);
        
        // Preparar datos para la API
        const documentData = {
            userId: auth.user.id,
            plantillaId: currentPlantilla.id,
            format: format,
            datos: formData
        };
        
        // Generar documento
        const blob = await generateDocumentAPI(documentData);
        
        // Descargar documento
        const filename = `${currentPlantilla.nombre.replace(/\s+/g, '_')}_${Date.now()}.${format.toLowerCase()}`;
        downloadBlob(blob, filename);
        
        // Actualizar contador de consultas
        await updateUserConsultations();
        
        showSuccess(`Documento ${format} generado exitosamente`);
        
    } catch (error) {
        console.error('Error al generar documento:', error);
        showError('Error al generar el documento: ' + error.message);
    } finally {
        showLoading(false);
    }
}

/**
 * Actualiza el contador de consultas del usuario
 */
async function updateUserConsultations() {
    try {
        const auth = getAuthState();
        if (!auth) return;
        
        // Obtener información actualizada del usuario
        const updatedUser = await getUser(auth.user.id);
        
        // Actualizar en localStorage
        updateUserData(updatedUser);
        
        // Actualizar interfaz
        displayUserInfo(updatedUser);
        
    } catch (error) {
        console.error('Error al actualizar consultas:', error);
    }
}

/**
 * Configura la navegación activa
 */
function setActiveNavigation() {
    const currentPage = window.location.pathname.split('/').pop();
    const navLinks = document.querySelectorAll('.nav-menu a');
    
    navLinks.forEach(link => {
        link.classList.remove('active');
        
        const href = link.getAttribute('href');
        if (href === 'plantillas.html') {
            link.classList.add('active');
        }
    });
}

/**
 * Muestra/oculta elementos según el rol del usuario
 */
function updateUIRole(rol) {
    const roleElements = document.querySelectorAll('[data-role]');
    roleElements.forEach(element => {
        const requiredRole = element.getAttribute('data-role');
        const hasAccess = hasRole(requiredRole);
        
        if (hasAccess) {
            element.style.display = 'block';
        } else {
            element.style.display = 'none';
        }
    });
}

/**
 * Muestra información del usuario en el header
 */
function displayUserInfo(user) {
    const userInfoElement = document.getElementById('user-info');
    if (userInfoElement) {
        // Formatear fechas si existen
        const fechaVencimiento = user.membresia?.fechaVencimiento || user.membresia?.vigenciaHasta;
        const formattedDate = fechaVencimiento ? new Date(fechaVencimiento).toLocaleDateString() : 'No disponible';
        const estadoMembresia = user.membresia?.activa ? 'Activa' : 'Inactiva';
        
        userInfoElement.innerHTML = `
            <div class="user-details">
                <h3>${user.emailInstitucional}</h3>
                <div class="user-grid" style="display: grid; grid-template-columns: 1fr 1fr; gap: 10px;">
                    <div>
                        <p><strong>Rol:</strong> ${user.rol}</p>
                        <p><strong>Institución:</strong> ${user.institucion}</p>
                        <p><strong>Secretaría:</strong> ${user.secretaria || 'No registrada'}</p>
                    </div>
                    <div>
                        <p><strong>Membresía:</strong> ${user.membresia?.tipo || 'No disponible'}</p>
                        <p><strong>Estado:</strong> ${estadoMembresia}</p>
                        <p><strong>Vigencia:</strong> ${formattedDate}</p>
                        <p><strong>Consultas:</strong> ${user.consultasMes || 0} / ${user.membresia?.limiteConsultasMes || 0}</p>
                        <p><strong>Restantes:</strong> ${user.membresia?.consultasRestantes || 0}</p>
                    </div>
                </div>
            </div>
        `;
    }
}

/**
 * Maneja el evento de cierre de sesión
 */
function handleLogout() {
    logout();
}

// Inicializar cuando el DOM esté listo
document.addEventListener('DOMContentLoaded', function() {
    initGenerador();
    
    // Configurar botón de logout
    const logoutButton = document.querySelector('a[onclick="logout()"]');
    if (logoutButton) {
        logoutButton.addEventListener('click', function(e) {
            e.preventDefault();
            handleLogout();
        });
    }
});