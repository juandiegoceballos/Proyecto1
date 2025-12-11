// Módulo del dashboard principal

/**
 * Inicializa el dashboard
 */
async function initDashboard() {
    // Verificar autenticación
    if (!requireAuth()) {
        return;
    }
    
    const auth = getAuthState();
    if (!auth) return;
    
    // Mostrar información del usuario
    displayUserInfo(auth.user);
    
    // Actualizar interfaz según rol
    updateUIRole(auth.user.rol);
    
    // Cargar estadísticas
    await loadDashboardStats();
    
    // Configurar navegación activa
    setActiveNavigation();
}

/**
 * Carga las estadísticas del dashboard
 */
async function loadDashboardStats() {
    try {
        showLoading(true);
        
        let auth = getAuthState();
        if (!auth) return;

        // Refresh user data from server to ensure latest membership status
        try {
            const freshUser = await getUser(auth.user.id);
            updateUserData(freshUser);
            auth = getAuthState(); // Reload updated data
        } catch (e) {
            console.warn('Could not refresh user data:', e);
        }
        
        // Actualizar estadísticas del usuario
        const consultasRestantes = auth.user.membresia?.consultasRestantes || 0;
        const fechaVencimiento = auth.user.membresia?.fechaVencimiento ? 
            formatDate(auth.user.membresia.fechaVencimiento) : 'No disponible';
        
        document.getElementById('consultas-restantes').textContent = consultasRestantes;
        document.getElementById('fecha-vencimiento').textContent = fechaVencimiento;
        
        // Cargar número de plantillas disponibles
        const plantillas = await getPlantillas();
        document.getElementById('plantillas-disponibles').textContent = plantillas.length;
        
        // Verificar si el usuario puede generar documentos
        if (!canGenerateDocument()) {
            showWarning('Su membresía ha expirado o no tiene consultas disponibles. Por favor, renueve su membresía.');
        }
        
    } catch (error) {
        console.error('Error al cargar estadísticas:', error);
        showError('Error al cargar estadísticas del dashboard');
    } finally {
        showLoading(false);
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
        if (href === currentPage || (currentPage === 'dashboard.html' && href === 'dashboard.html')) {
            link.classList.add('active');
        }
    });
}

/**
 * Muestra un mensaje de advertencia
 * @param {string} message - Mensaje de advertencia
 */
function showWarning(message) {
    const warningElement = document.createElement('div');
    warningElement.className = 'warning-message';
    warningElement.innerHTML = `
        <div style="background-color: #fef3c7; color: #92400e; padding: 1rem; border-radius: 0.375rem; margin-bottom: 1rem; border: 1px solid #f59e0b;">
            <strong>⚠️ Advertencia:</strong> ${message}
        </div>
    `;
    
    const container = document.querySelector('.container');
    container.insertBefore(warningElement, container.firstChild);
    
    setTimeout(() => {
        warningElement.remove();
    }, 10000);
}

/**
 * Actualiza la información del usuario en el dashboard
 */
async function updateUserInfo() {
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
        console.error('Error al actualizar información del usuario:', error);
    }
}

/**
 * Configura el botón de renovación de membresía
 */
function setupMembershipRenewal() {
    const auth = getAuthState();
    if (!auth) return;
    
    const membresia = auth.user.membresia;
    if (!membresia) return;
    
    const isExpired = new Date(membresia.fechaVencimiento) < new Date();
    const lowConsultations = membresia.consultasRestantes <= 5;
    
    if (isExpired || lowConsultations) {
        const renewalButton = document.createElement('button');
        renewalButton.className = 'btn btn-warning';
        renewalButton.textContent = 'Renovar Membresía';
        renewalButton.onclick = () => {
            // Redirigir a la página de renovación (por implementar)
            showNotification('Función de renovación en desarrollo', 'warning');
        };
        
        const userInfo = document.getElementById('user-info');
        userInfo.appendChild(renewalButton);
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
    initDashboard();
    
    // Configurar botón de logout
    const logoutButton = document.querySelector('a[onclick="logout()"]');
    if (logoutButton) {
        logoutButton.addEventListener('click', function(e) {
            e.preventDefault();
            handleLogout();
        });
    }
    
    // Actualizar información del usuario cada 30 segundos
    setInterval(updateUserInfo, 30000);
});