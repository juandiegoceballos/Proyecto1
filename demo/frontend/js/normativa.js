// Normativa Management Module
document.addEventListener('DOMContentLoaded', function () {
    // Verificar autenticación
    if (!requireAuth()) {
        return;
    }

    // Check if user has permission to access this page
    if (!hasRole('ABOGADO') && !hasRole('ADMINISTRADOR')) {
        showError('No tienes permisos para acceder a esta página');
        setTimeout(() => window.location.href = 'dashboard.html', 2000);
        return;
    }

    // Display user info and update UI based on role
    const auth = getAuthState();
    if (auth && auth.user) {
        displayUserInfo(auth.user);
        updateUIRole(auth.user.rol);
    }

    // Initialize page
    // Se elimina loadNormativa() aquí porque se llama después de setupEventListeners
    setupEventListeners();
    loadNormativa();
});

function setupEventListeners() {
    // Add normativa button
    const addBtn = document.getElementById('addNormativaBtn');
    if (addBtn) {
        addBtn.addEventListener('click', () => {
            openNormativaModal();
        });
    }

    // Search and filter
    const searchInput = document.getElementById('searchInput');
    if (searchInput) {
        searchInput.addEventListener('input', debounce(filterNormativa, 300));
    }
    
    const estadoFilter = document.getElementById('estadoFilter');
    if (estadoFilter) {
        estadoFilter.addEventListener('change', filterNormativa);
    }

    // Modal controls
    const modal = document.getElementById('normativaModal');
    const viewModal = document.getElementById('viewModal');

    document.querySelectorAll('.modal-close').forEach(btn => {
        btn.addEventListener('click', () => {
            if (modal) modal.style.display = 'none';
            if (viewModal) viewModal.style.display = 'none';
        });
    });

    const cancelBtn = document.getElementById('cancelBtn');
    if (cancelBtn) {
        cancelBtn.addEventListener('click', () => {
            if (modal) modal.style.display = 'none';
        });
    }

    const closeViewBtn = document.getElementById('closeViewBtn');
    if (closeViewBtn) {
        closeViewBtn.addEventListener('click', () => {
            if (viewModal) viewModal.style.display = 'none';
        });
    }

    // Form submission
    const form = document.getElementById('normativaForm');
    if (form) {
        form.addEventListener('submit', handleNormativaSubmit);
    }

    // Logout
    const logoutBtn = document.getElementById('logoutBtn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', logout);
    }
}

async function loadNormativa() {
    try {
        showLoading('normativaList');

        // Nota: La ruta correcta según controller documentation es /referencias
        
        const normativa = await apiCall('/referencias'); 
        // apiCall devuelve los datos directamente o lanza error
        
        displayNormativa(normativa);
    } catch (error) {
        console.error('Error loading normativa:', error);
        // showNotification('Error al cargar la normativa', 'error');
        const list = document.getElementById('normativaList');
        if (list) list.innerHTML = '<p class="error">Error al cargar datos. Intente nuevamente.</p>';
    }
}

function displayNormativa(normativa) {
    const container = document.getElementById('normativaList');
    if (!container) return;

    if (!normativa || normativa.length === 0) {
        container.innerHTML = '<p class="empty-state">No hay referencias normativas registradas</p>';
        return;
    }

    container.innerHTML = normativa.map(item => `
        <div class="normativa-card" data-id="${item.id}">
            <div class="normativa-header">
                <span class="normativa-type ${item.estado ? item.estado.toLowerCase() : ''}">${item.estado || 'SIN ESTADO'}</span>
                <div class="normativa-actions">
                    <button class="btn-icon" onclick="viewNormativa(${item.id})" title="Ver">
                        👁️
                    </button>
                    ${(hasRole('ABOGADO') || hasRole('ADMINISTRADOR')) ? `
                        <button class="btn-icon" onclick="editNormativa(${item.id})" title="Editar">
                            ✏️
                        </button>
                        <button class="btn-icon btn-danger" onclick="deleteNormativa(${item.id})" title="Eliminar">
                            🗑️
                        </button>
                    ` : ''}
                </div>
            </div>
            <h3 class="normativa-title">${item.titulo}</h3>
            <div class="normativa-meta">
                <span><strong>Fuente:</strong> ${item.fuenteOficial}</span>
                <span><strong>Publicación:</strong> ${formatDate(item.fechaPublicacion)}</span>
            </div>
            ${item.rutasDocumento ? `<div class="normativa-links"><small>📄 ${item.rutasDocumento.split(',').length} documentos adjuntos</small></div>` : ''}
        </div>
    `).join('');
}

function filterNormativa() {
    const searchInput = document.getElementById('searchInput');
    const estadoFilter = document.getElementById('estadoFilter');
    
    if (!searchInput || !estadoFilter) return;

    const searchTerm = searchInput.value.toLowerCase();
    const filterValue = estadoFilter.value;
    const cards = document.querySelectorAll('.normativa-card');

    cards.forEach(card => {
        const title = card.querySelector('.normativa-title').textContent.toLowerCase();
        const fuente = card.querySelector('.normativa-meta').textContent.toLowerCase();
        const estado = card.querySelector('.normativa-type').textContent;

        const matchesSearch = title.includes(searchTerm) || fuente.includes(searchTerm);
        const matchesEstado = !filterValue || estado === filterValue;

        card.style.display = matchesSearch && matchesEstado ? 'block' : 'none';
    });
}

function openNormativaModal(normativa = null) {
    const modal = document.getElementById('normativaModal');
    const form = document.getElementById('normativaForm');
    const title = document.getElementById('modalTitle');
    
    if (!modal || !form || !title) return;

    form.reset();
    document.getElementById('normativaId').value = '';

    if (normativa) {
        title.textContent = 'Editar Referencia Normativa';
        document.getElementById('normativaId').value = normativa.id;
        document.getElementById('titulo').value = normativa.titulo;
        document.getElementById('estado').value = normativa.estado;
        document.getElementById('fechaPublicacion').value = normativa.fechaPublicacion;
        document.getElementById('fuenteOficial').value = normativa.fuenteOficial;
        document.getElementById('rutasDocumento').value = normativa.rutasDocumento;
    } else {
        title.textContent = 'Agregar Referencia Normativa';
    }

    modal.style.display = 'flex';
}

async function editNormativa(id) {
    try {
        const normativa = await apiCall(`/referencias/${id}`); 
        // apiCall devuelve los datos directamente
        
        openNormativaModal(normativa);
    } catch (error) {
        console.error('Error loading normativa:', error);
        showNotification('Error al cargar la referencia para editar', 'error');
    }
}

async function viewNormativa(id) {
    try {
        const normativa = await apiCall(`/referencias/${id}`);
        // apiCall devuelve los datos directamente
        
        const modal = document.getElementById('viewModal');
        const title = document.getElementById('viewTitle');
        const content = document.getElementById('viewContent');

        if (!modal || !title || !content) return;

        title.textContent = normativa.titulo;
        
        // Procesar links
        const linksHtml = normativa.rutasDocumento 
            ? normativa.rutasDocumento.split(',').map(link => {
                const url = link.trim();
                return `<li><a href="${url}" target="_blank" rel="noopener noreferrer">${url}</a></li>`;
              }).join('')
            : '<li>No hay documentos adjuntos</li>';

        content.innerHTML = `
            <div class="normativa-detail">
                <div class="detail-section">
                    <h4>Información General</h4>
                    <p><strong>Estado:</strong> <span class="badge ${normativa.estado.toLowerCase()}">${normativa.estado}</span></p>
                    <p><strong>Fecha de Publicación:</strong> ${formatDate(normativa.fechaPublicacion)}</p>
                    <p><strong>Fuente Oficial:</strong> ${normativa.fuenteOficial}</p>
                </div>
                
                <div class="detail-section">
                    <h4>Documentos</h4>
                    <ul class="document-links">
                        ${linksHtml}
                    </ul>
                </div>
            </div>
        `;

        modal.style.display = 'flex';
    } catch (error) {
        console.error('Error loading normativa:', error);
        showNotification('Error al cargar la referencia', 'error');
    }
}

async function deleteNormativa(id) {
    if (!confirm('¿Está seguro de eliminar esta referencia normativa?')) {
        return;
    }

    try {
        const auth = getAuthState();
        if (!auth || !auth.user) {
            showNotification('Sesión expirada', 'error');
            return;
        }

        // El controller espera userId como RequestParam
        await apiCall(`/referencias/${id}?userId=${auth.user.id}`, {
            method: 'DELETE'
        });

        showNotification('Referencia eliminada exitosamente', 'success');
        
        // Remove from DOM
        const card = document.querySelector(`.normativa-card[data-id="${id}"]`);
        if (card) card.remove();
        
        // Recargar si no quedan elementos (opcional, para mostrar empty state)
        const cards = document.querySelectorAll('.normativa-card');
        if (cards.length === 0) loadNormativa();

    } catch (error) {
        console.error('Error deleting normativa:', error);
        showNotification('Error al eliminar la referencia: ' + error.message, 'error');
    }
}

async function handleNormativaSubmit(e) {
    e.preventDefault();

    const auth = getAuthState();
    if (!auth || !auth.user) {
        showNotification('Debes iniciar sesión', 'error');
        return;
    }

    const id = document.getElementById('normativaId').value;
    const titulo = document.getElementById('titulo').value;
    const estado = document.getElementById('estado').value;
    const fechaPublicacion = document.getElementById('fechaPublicacion').value;
    const fuenteOficial = document.getElementById('fuenteOficial').value;
    const rutasDocumento = document.getElementById('rutasDocumento').value;

    const requestData = {
        userId: auth.user.id,
        titulo,
        estado,
        fechaPublicacion,
        fuenteOficial,
        rutasDocumento
    };

    try {
        const method = id ? 'PUT' : 'POST';
        const endpoint = id ? `/referencias/${id}` : '/referencias';

        console.log(`Enviando solicitud ${method} a ${endpoint}`);
        console.log('Datos:', requestData);

        const data = await apiCall(endpoint, {
            method: method,
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(requestData)
        });

        // apiCall ya lanza error si no es OK. Si llegamos aquí, fue exitoso.
        console.log('Respuesta recibida:', data);
        
        showNotification(id ? 'Referencia actualizada' : 'Referencia creada', 'success');
        document.getElementById('normativaModal').style.display = 'none';
        loadNormativa(); // Recargar lista

    } catch (error) {
        console.error('Error saving normativa:', error);
        showNotification('Error al guardar referencia: ' + error.message, 'error');
    }
}

// Helper para formatear fecha (si no existe en utils.js, lo definimos aquí o usamos el global)
function formatDate(dateString) {
    if (!dateString) return '';
    const options = { year: 'numeric', month: 'long', day: 'numeric' };
    return new Date(dateString).toLocaleDateString('es-ES', options);
}

// Exponer funciones globales para los onclick del HTML generado
window.editNormativa = editNormativa;
window.deleteNormativa = deleteNormativa;
window.viewNormativa = viewNormativa;
