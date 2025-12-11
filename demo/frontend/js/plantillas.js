// Módulo de gestión de plantillas

let plantillas = [];
let filteredPlantillas = [];

/**
 * Inicializa la página de plantillas
 */
async function initPlantillas() {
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

    // Configurar navegación activa
    setActiveNavigation();

    // Cargar plantillas
    await loadPlantillas();

    // Configurar búsqueda
    setupSearch();

    // Configurar formulario de creación
    setupCreateForm();
}

/**
 * Carga las plantillas desde el servidor
 */
async function loadPlantillas() {
    try {
        showLoading(true);

        plantillas = await getPlantillas();
        filteredPlantillas = [...plantillas];

        renderPlantillas();

    } catch (error) {
        console.error('Error al cargar plantillas:', error);
        showError('Error al cargar las plantillas');
    } finally {
        showLoading(false);
    }
}

/**
 * Renderiza las plantillas en el grid
 */
function renderPlantillas() {
    const grid = document.getElementById('plantillas-grid');
    const noResults = document.getElementById('no-results');

    if (!grid) return;

    if (filteredPlantillas.length === 0) {
        grid.innerHTML = '';
        noResults.classList.remove('hidden');
        return;
    }

    noResults.classList.add('hidden');

    grid.innerHTML = filteredPlantillas.map(plantilla => `
        <div class="plantilla-card" onclick="viewPlantilla(${plantilla.id})">
            <div class="plantilla-actions" onclick="event.stopPropagation()">
                ${hasRole('ABOGADO') ? `
                    <button class="btn btn-warning btn-small" onclick="event.stopPropagation(); editPlantilla(${plantilla.id})">✏️</button>
                    <button class="btn btn-danger btn-small" onclick="event.stopPropagation(); handleDeletePlantilla(${plantilla.id})">🗑️</button>
                ` : ''}
            </div>
            <h4>${plantilla.nombre}</h4>
            <span class="tipo">${plantilla.tipoDocumento}</span>
            <p style="color: var(--text-secondary); margin-top: 0.5rem;">
                ${plantilla.descripcion || 'Sin descripción'}
            </p>
            <div style="margin-top: 1rem; text-align: center;">
                <button class="btn btn-success btn-small" onclick="event.stopPropagation(); selectPlantilla(${plantilla.id})">
                    Usar Plantilla
                </button>
            </div>
        </div>
    `).join('');
}

/**
 * Muestra el contenido de la plantilla (solo lectura)
 * @param {number} plantillaId - ID de la plantilla
 */
function viewPlantilla(plantillaId) {
    const plantilla = plantillas.find(p => p.id === plantillaId);
    if (!plantilla) return;

    // Crear modal de vista previa si no existe
    if (!document.getElementById('preview-modal')) {
        const modalHTML = `
            <div id="preview-modal" class="modal hidden">
                <div class="modal-content">
                    <div class="modal-header">
                        <h3 id="preview-title"></h3>
                        <button class="close" onclick="document.getElementById('preview-modal').classList.add('hidden')">&times;</button>
                    </div>
                    <div class="modal-body">
                        <div id="preview-content" style="white-space: pre-wrap; background: #f9f9f9; padding: 1rem; border-radius: 0.5rem; max-height: 60vh; overflow-y: auto;"></div>
                        <div class="form-actions">
                            <button class="btn btn-secondary" onclick="document.getElementById('preview-modal').classList.add('hidden')">Cerrar</button>
                        </div>
                    </div>
                </div>
            </div>
        `;
        document.body.insertAdjacentHTML('beforeend', modalHTML);
    }

    const modal = document.getElementById('preview-modal');
    document.getElementById('preview-title').textContent = plantilla.nombre;
    document.getElementById('preview-content').textContent = plantilla.estructuraFormulario;

    modal.classList.remove('hidden');
}

/**
 * Configura la búsqueda de plantillas
 */
function setupSearch() {
    const searchInput = document.getElementById('search-input');
    if (!searchInput) return;

    searchInput.addEventListener('input', function () {
        const searchTerm = this.value.toLowerCase();

        if (searchTerm === '') {
            filteredPlantillas = [...plantillas];
        } else {
            filteredPlantillas = plantillas.filter(plantilla =>
                plantilla.nombre.toLowerCase().includes(searchTerm) ||
                plantilla.tipoDocumento.toLowerCase().includes(searchTerm) ||
                (plantilla.descripcion && plantilla.descripcion.toLowerCase().includes(searchTerm))
            );
        }

        renderPlantillas();
    });
}

/**
 * Selecciona una plantilla para generar documento
 * @param {number} plantillaId - ID de la plantilla
 */
function selectPlantilla(plantillaId) {
    if (!canGenerateDocument()) {
        showError('No puede generar documentos. Su membresía ha expirado o no tiene consultas disponibles.');
        return;
    }

    // Redirigir a la página de generación con el ID de la plantilla
    window.location.href = `generador.html?plantilla=${plantillaId}`;
}

/**
 * Muestra el modal de creación de plantilla
 */
function showCreateModal() {
    if (!hasRole('ABOGADO')) {
        showError('No tiene permisos para crear plantillas');
        return;
    }

    const modal = document.getElementById('create-modal');
    if (modal) {
        modal.classList.remove('hidden');
    }
}

/**
 * Cierra el modal de creación de plantilla
 */
function closeCreateModal() {
    const modal = document.getElementById('create-modal');
    if (modal) {
        modal.classList.add('hidden');
        // Limpiar formulario
        const form = document.getElementById('create-plantilla-form');
        form.reset();
        form.removeAttribute('data-edit-id');

        // Resetear títulos
        document.querySelector('#create-modal h3').textContent = 'Crear Nueva Plantilla';
        document.querySelector('#create-modal button[type="submit"]').textContent = 'Crear Plantilla';
    }
}

/**
 * Configura el formulario de creación de plantilla
 */
function setupCreateForm() {
    const form = document.getElementById('create-plantilla-form');
    if (!form) return;

    form.addEventListener('submit', async function (event) {
        event.preventDefault();

        try {
            const auth = getAuthState();
            if (!auth) return;

            const formData = getFormData(form);

            // Validar estructura (ahora es texto plano)
            const estructura = formData.estructura;
            if (!estructura || estructura.trim() === '') {
                showError('El contenido de la plantilla es requerido');
                return;
            }

            const plantillaData = {
                userId: auth.user.id,
                nombre: formData.nombre,
                tipoDocumento: formData.tipo,
                estructuraFormulario: estructura,
                descripcion: formData.descripcion
            };

            showLoading(true);

            // Verificar si es creación o edición
            const plantillaId = form.getAttribute('data-edit-id');

            if (plantillaId) {
                await updatePlantilla(plantillaId, plantillaData);
                showSuccess('Plantilla actualizada exitosamente');
            } else {
                await createPlantilla(plantillaData);
                showSuccess('Plantilla creada exitosamente');
            }

            closeCreateModal();

            // Recargar plantillas
            await loadPlantillas();

        } catch (error) {
            console.error('Error al guardar plantilla:', error);
            showError('Error al guardar la plantilla: ' + error.message);
        } finally {
            showLoading(false);
        }
    });
}

/**
 * Edita una plantilla existente
 * @param {number} plantillaId - ID de la plantilla
 */
async function editPlantilla(plantillaId) {
    const plantilla = plantillas.find(p => p.id === plantillaId);
    if (!plantilla) return;

    // Llenar formulario
    document.getElementById('plantilla-nombre').value = plantilla.nombre;
    document.getElementById('plantilla-tipo').value = plantilla.tipoDocumento;
    document.getElementById('plantilla-estructura').value = plantilla.estructuraFormulario;
    document.getElementById('plantilla-descripcion').value = plantilla.descripcion || '';

    // Cambiar título y botón
    document.querySelector('#create-modal h3').textContent = 'Editar Plantilla';
    document.querySelector('#create-modal button[type="submit"]').textContent = 'Actualizar Plantilla';

    // Guardar ID en el formulario
    document.getElementById('create-plantilla-form').setAttribute('data-edit-id', plantillaId);

    showCreateModal();
}

/**
 * Elimina una plantilla
 * @param {number} plantillaId - ID de la plantilla
 */
async function handleDeletePlantilla(plantillaId) {
    if (!confirm('¿Está seguro de que desea eliminar esta plantilla?')) {
        return;
    }

    try {
        const auth = getAuthState();
        if (!auth) return;

        showLoading(true);

        // Call the API function from api.js
        await deletePlantilla(plantillaId, auth.user.id);

        // Remove from both arrays to update UI immediately
        plantillas = plantillas.filter(p => p.id !== plantillaId);
        filteredPlantillas = filteredPlantillas.filter(p => p.id !== plantillaId);

        // Re-render the grid with updated arrays
        renderPlantillas();

        showSuccess('Plantilla eliminada exitosamente');

    } catch (error) {
        console.error('Error al eliminar plantilla:', error);
        showError('Error al eliminar la plantilla: ' + error.message);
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
        if (href === currentPage) {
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
document.addEventListener('DOMContentLoaded', function () {
    initPlantillas();

    // Configurar botón de logout
    const logoutButton = document.querySelector('a[onclick="logout()"]');
    if (logoutButton) {
        logoutButton.addEventListener('click', function (e) {
            e.preventDefault();
            handleLogout();
        });
    }

    // Cerrar modal al hacer clic fuera de él
    window.addEventListener('click', function (event) {
        const modal = document.getElementById('create-modal');
        if (event.target === modal) {
            closeCreateModal();
        }
    });
});