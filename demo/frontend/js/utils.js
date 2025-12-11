// Utilidades generales del sistema

/**
 * Crea una función debounce que retrasa la ejecución
 * @param {Function} func - Función a ejecutar
 * @param {number} wait - Tiempo de espera en ms
 */
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

/**
 * Muestra un mensaje de error
 * @param {string} message - Mensaje de error
 * @param {string} elementId - ID del elemento donde mostrar el mensaje (default: 'error-message')
 */
function showError(message, elementId = 'error-message') {
    const errorElement = document.getElementById(elementId);
    if (errorElement) {
        errorElement.textContent = message;
        errorElement.style.display = 'block';
        setTimeout(() => {
            errorElement.style.display = 'none';
        }, 5000);
    }
}

/**
 * Muestra un mensaje de éxito
 * @param {string} message - Mensaje de éxito
 * @param {string} elementId - ID del elemento donde mostrar el mensaje (default: 'success-message')
 */
function showSuccess(message, elementId = 'success-message') {
    const successElement = document.getElementById(elementId);
    if (successElement) {
        successElement.textContent = message;
        successElement.style.display = 'block';
        setTimeout(() => {
            successElement.style.display = 'none';
        }, 5000);
    }
}

/**
 * Limpia los mensajes de error y éxito
 */
function clearMessages() {
    const errorElements = document.querySelectorAll('.error-message');
    const successElements = document.querySelectorAll('.success-message');

    errorElements.forEach(el => el.style.display = 'none');
    successElements.forEach(el => el.style.display = 'none');
}

/**
 * Valida un email (institucional o personal)
 * @param {string} email - Email a validar
 * @returns {boolean} - true si es válido, false si no
 */
function validateInstitutionalEmail(email) {
    // Expresión regular estándar para validar emails
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
}

/**
 * Obtiene el estado de autenticación del usuario
 * @returns {object|null} - Objeto con datos del usuario o null si no está autenticado
 */
function getAuthState() {
    try {
        const authData = localStorage.getItem('auth');
        if (!authData) return null;

        const { user, timestamp } = JSON.parse(authData);
        const isExpired = Date.now() - timestamp > 24 * 60 * 60 * 1000; // 24 horas

        if (isExpired) {
            localStorage.removeItem('auth');
            return null;
        }

        return { user };
    } catch (error) {
        localStorage.removeItem('auth');
        return null;
    }
}

/**
 * Guarda el estado de autenticación
 * @param {object} userData - Datos del usuario
 */
function saveAuthState(userData) {
    const authData = {
        user: userData,
        timestamp: Date.now()
    };
    localStorage.setItem('auth', JSON.stringify(authData));
}

/**
 * Cierra sesión
 */
function logout() {
    localStorage.removeItem('auth');
    window.location.href = 'index.html';
}

/**
 * Verifica si el usuario tiene un rol específico
 * @param {string} requiredRole - Rol requerido
 * @returns {boolean} - true si tiene el rol o es ADMINISTRADOR
 */
function hasRole(requiredRole) {
    const auth = getAuthState();
    if (!auth) return false;

    const userRole = auth.user.rol;

    // ADMINISTRADOR tiene acceso a todo
    if (userRole === 'ADMINISTRADOR') return true;

    // Verificar si el usuario tiene exactamente el rol requerido
    return userRole === requiredRole;
}

/**
 * Verifica si el usuario puede generar documentos
 * @returns {boolean} - true si puede generar documentos
 */
function canGenerateDocument() {
    const auth = getAuthState();
    if (!auth) return false;

    const { membresia } = auth.user;
    if (!membresia) return false;

    const isExpired = new Date(membresia.fechaVencimiento) < new Date();
    const hasConsultations = membresia.consultasRestantes > 0;

    return !isExpired && hasConsultations;
}

/**
 * Actualiza la información del usuario en localStorage
 * @param {object} updatedData - Datos actualizados del usuario
 */
function updateUserData(updatedData) {
    const auth = getAuthState();
    if (!auth) return;

    const newUserData = { ...auth.user, ...updatedData };
    saveAuthState(newUserData);
}

/**
 * Redirige si no está autenticado
 * @param {string} redirectTo - Página a redirigir (default: 'index.html')
 */
function requireAuth(redirectTo = 'index.html') {
    if (!getAuthState()) {
        window.location.href = redirectTo;
        return false;
    }
    return true;
}

/**
 * Formatea una fecha para mostrar
 * @param {string} dateString - Fecha en formato ISO
 * @returns {string} - Fecha formateada
 */
function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('es-CO', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    });
}

/**
 * Muestra un spinner de carga en un contenedor
 * @param {string} containerId - ID del contenedor
 */
function showLoading(containerId) {
    const container = document.getElementById(containerId);
    if (container) {
        container.innerHTML = '<div class="spinner">Cargando...</div>';
    }
}

/**
 * Muestra una notificación tipo toast
 * @param {string} message - Mensaje a mostrar
 * @param {string} type - 'success', 'error', 'info'
 */
function showNotification(message, type = 'info') {
    // Crear contenedor de notificaciones si no existe
    let container = document.getElementById('notification-container');
    if (!container) {
        container = document.createElement('div');
        container.id = 'notification-container';
        container.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            z-index: 9999;
        `;
        document.body.appendChild(container);
    }

    // Crear notificación
    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
    notification.style.cssText = `
        background: ${type === 'error' ? '#ef4444' : type === 'success' ? '#10b981' : '#3b82f6'};
        color: white;
        padding: 1rem;
        margin-bottom: 0.5rem;
        border-radius: 0.5rem;
        box-shadow: 0 2px 4px rgba(0,0,0,0.1);
        min-width: 300px;
        animation: slideIn 0.3s ease-out;
    `;
    notification.textContent = message;

    container.appendChild(notification);

    // Remover después de 3 segundos
    setTimeout(() => {
        notification.style.animation = 'slideOut 0.3s ease-in forwards';
        setTimeout(() => {
            notification.remove();
        }, 300);
    }, 3000);
}


/**
 * Valida un formulario HTML
 * @param {HTMLFormElement} form - Formulario a validar
 * @returns {boolean} - true si es válido, false si no
 */
function validateForm(form) {
    const requiredFields = form.querySelectorAll('[required]');
    let isValid = true;

    requiredFields.forEach(field => {
        if (!field.value.trim()) {
            field.classList.add('error');
            isValid = false;
        } else {
            field.classList.remove('error');
        }
    });

    return isValid;
}

/**
 * Obtiene los datos de un formulario como objeto
 * @param {HTMLFormElement} form - Formulario
 * @returns {object} - Objeto con los datos del formulario
 */
function getFormData(form) {
    const formData = new FormData(form);
    const data = {};

    for (let [key, value] of formData.entries()) {
        data[key] = value;
    }

    return data;
}

// Agregar estilos CSS para notificaciones
const notificationStyles = `
.notification {
    position: fixed;
    top: 20px;
    right: 20px;
    padding: 1rem 1.5rem;
    border-radius: 0.375rem;
    color: white;
    font-weight: 500;
    z-index: 1000;
    animation: slideIn 0.3s ease-out;
}

.notification-success {
    background-color: var(--success-color, #10b981);
}

.notification-error {
    background-color: var(--error-color, #ef4444);
}

.notification-warning {
    background-color: var(--warning-color, #f59e0b);
}

@keyframes slideIn {
    from {
        transform: translateX(100%);
        opacity: 0;
    }
    to {
        transform: translateX(0);
        opacity: 1;
    }
}
`;

// Agregar estilos al head si no existen
if (!document.querySelector('#notification-styles')) {
    const style = document.createElement('style');
    style.id = 'notification-styles';
    style.textContent = notificationStyles;
    document.head.appendChild(style);
}