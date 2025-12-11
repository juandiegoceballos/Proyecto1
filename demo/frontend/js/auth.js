// Módulo de autenticación

/**
 * Muestra una pestaña específica (login o register)
 * @param {string} tabName - Nombre de la pestaña
 */
function showTab(tabName) {
    // Ocultar todas las pestañas
    const tabContents = document.querySelectorAll('.tab-content');
    tabContents.forEach(content => content.classList.remove('active'));
    
    // Desactivar todos los botones
    const tabButtons = document.querySelectorAll('.tab-button');
    tabButtons.forEach(button => button.classList.remove('active'));
    
    // Mostrar la pestaña seleccionada
    document.getElementById(`${tabName}-tab`).classList.add('active');
    
    // Activar el botón correspondiente
    event.target.classList.add('active');
    
    // Limpiar mensajes
    clearMessages();
}

/**
 * Maneja el registro de un nuevo usuario
 * @param {Event} event - Evento del formulario
 */
async function handleRegister(event) {
    event.preventDefault();
    clearMessages();
    
    const form = event.target;
    const formData = getFormData(form);
    
    // Validar email
    if (!validateInstitutionalEmail(formData.emailInstitucional)) {
        showError('Por favor ingrese un email válido');
        return;
    }
    
    // Validar campos requeridos
    if (!validateForm(form)) {
        showError('Por favor complete todos los campos requeridos');
        return;
    }
    
    try {
        showLoading(true);
        
        // Preparar datos para el backend
        const userData = {
            emailInstitucional: formData.emailInstitucional,
            rol: formData.rol,
            institucion: formData.institucion,
            secretaria: formData.secretaria,
            tipoMembresia: formData.tipoMembresia
        };
        
        const response = await registerUser(userData);
        
        // Guardar estado de autenticación
        saveAuthState(response);
        
        showSuccess('Registro exitoso. Redirigiendo al dashboard...');
        
        // Redirigir al dashboard después de 2 segundos
        setTimeout(() => {
            window.location.href = 'dashboard.html';
        }, 2000);
        
    } catch (error) {
        console.error('Error en el registro:', error);
        showError('Error al registrar usuario: ' + error.message);
    } finally {
        showLoading(false);
    }
}

/**
 * Maneja el inicio de sesión
 * @param {Event} event - Evento del formulario
 */
async function handleLogin(event) {
    event.preventDefault();
    clearMessages();
    
    const form = event.target;
    const formData = getFormData(form);
    
    // Validar email
    if (!validateInstitutionalEmail(formData.emailInstitucional)) {
        showError('Por favor ingrese un email válido');
        return;
    }
    
    try {
        showLoading(true);
        
        const user = await loginUser(formData.emailInstitucional);
        
        // Guardar estado de autenticación
        saveAuthState(user);
        
        showSuccess('Inicio de sesión exitoso. Redirigiendo...');
        
        // Redirigir al dashboard después de 1 segundo
        setTimeout(() => {
            window.location.href = 'dashboard.html';
        }, 1000);
        
    } catch (error) {
        console.error('Error en el login:', error);
        showError('Error al iniciar sesión: ' + error.message);
    } finally {
        showLoading(false);
    }
}

/**
 * Inicializa el módulo de autenticación
 */
function initAuth() {
    // Verificar si ya está autenticado
    if (getAuthState()) {
        window.location.href = 'dashboard.html';
        return;
    }
    
    // Agregar event listeners
    const registerForm = document.getElementById('register-form');
    const loginForm = document.getElementById('login-form');
    
    if (registerForm) {
        registerForm.addEventListener('submit', handleRegister);
    }
    
    if (loginForm) {
        loginForm.addEventListener('submit', handleLogin);
    }
    
    // Agregar validación en tiempo real para email
    const emailInputs = document.querySelectorAll('input[type="email"]');
    emailInputs.forEach(input => {
        input.addEventListener('blur', function() {
            if (this.value && !validateInstitutionalEmail(this.value)) {
                this.classList.add('error');
                showError('Por favor ingrese un email válido', 'email-error');
            } else {
                this.classList.remove('error');
                const errorElement = document.getElementById('email-error');
                if (errorElement) errorElement.style.display = 'none';
            }
        });
    });
}

/**
 * Actualiza la interfaz según el rol del usuario
 * @param {string} rol - Rol del usuario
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
 * @param {object} user - Datos del usuario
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
 * Verifica el estado de autenticación y redirige si es necesario
 */
function checkAuthAndRedirect() {
    const auth = getAuthState();
    
    if (!auth) {
        // Si no está autenticado y no está en la página de login, redirigir
        if (!window.location.pathname.includes('index.html')) {
            window.location.href = 'index.html';
        }
        return false;
    }
    
    // Si está autenticado y está en la página de login, redirigir al dashboard
    if (window.location.pathname.includes('index.html')) {
        window.location.href = 'dashboard.html';
        return false;
    }
    
    return true;
}

// Inicializar cuando el DOM esté listo
document.addEventListener('DOMContentLoaded', function() {
    if (window.location.pathname.includes('index.html')) {
        initAuth();
    }
});