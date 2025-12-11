// Document Management Module
document.addEventListener('DOMContentLoaded', function() {
    // Verificar autenticación
    if (!requireAuth()) {
        return;
    }

    // Display user info and update UI based on role
    const auth = getAuthState();
    if (auth && auth.user) {
        displayUserInfo(auth.user);
        updateUIRole(auth.user.rol);
    }

    // Initialize page
    loadDocumentos();
    setupEventListeners();
});

function setupEventListeners() {
    // Upload button
    document.getElementById('uploadBtn').addEventListener('click', () => {
        openUploadModal();
    });

    // Search and filters
    document.getElementById('searchInput').addEventListener('input', debounce(filterDocumentos, 300));
    document.getElementById('tipoFilter').addEventListener('change', filterDocumentos);
    document.getElementById('estadoFilter').addEventListener('change', filterDocumentos);

    // Modal controls
    const uploadModal = document.getElementById('uploadModal');
    const viewModal = document.getElementById('viewModal');
    
    document.querySelectorAll('.modal-close').forEach(btn => {
        btn.addEventListener('click', () => {
            uploadModal.style.display = 'none';
            viewModal.style.display = 'none';
        });
    });

    document.getElementById('cancelUpload').addEventListener('click', () => {
        uploadModal.style.display = 'none';
    });

    document.getElementById('closeViewBtn').addEventListener('click', () => {
        viewModal.style.display = 'none';
    });

    // File upload handling
    const uploadArea = document.getElementById('uploadArea');
    const fileInput = document.getElementById('fileInput');
    
    uploadArea.addEventListener('click', () => fileInput.click());
    uploadArea.addEventListener('dragover', handleDragOver);
    uploadArea.addEventListener('drop', handleDrop);
    fileInput.addEventListener('change', handleFileSelect);
    
    document.getElementById('removeFile').addEventListener('click', removeFile);
    
    // Form submission
    document.getElementById('uploadForm').addEventListener('submit', handleUpload);

    // Logout
    document.getElementById('logoutBtn').addEventListener('click', logout);
}

async function loadDocumentos() {
    try {
        showLoading('documentosList');
        
        const response = await apiCall('/api/documentos');
        const documentos = await response.json();
        
        displayDocumentos(documentos);
    } catch (error) {
        console.error('Error loading documentos:', error);
        showNotification('Error al cargar los documentos', 'error');
        document.getElementById('documentosList').innerHTML = '<p class="error">Error al cargar datos</p>';
    }
}

function displayDocumentos(documentos) {
    const container = document.getElementById('documentosList');
    
    if (!documentos || documentos.length === 0) {
        container.innerHTML = '<p class="empty-state">No hay documentos registrados</p>';
        return;
    }

    container.innerHTML = documentos.map(doc => `
        <div class="documento-card" data-id="${doc.id}">
            <div class="documento-header">
                <div class="documento-icon ${doc.tipo_archivo.toLowerCase()}">
                    ${getFileIcon(doc.tipo_archivo)}
                </div>
                <div class="documento-actions">
                    <button class="btn-icon" onclick="viewDocumento(${doc.id})" title="Ver">
                        <svg width="16" height="16" fill="currentColor" viewBox="0 0 16 16">
                            <path d="M16 8s-3-5.5-8-5.5S0 8 0 8s3 5.5 8 5.5S16 8 16 8zM1.173 8a13.133 13.133 0 0 1 1.66-2.043C4.12 4.668 5.88 3.5 8 3.5c2.12 0 3.879 1.168 5.168 2.457A13.133 13.133 0 0 1 14.828 8c-.058.087-.122.183-.195.288-.335.48-.83 1.12-1.465 1.755C11.879 11.332 10.119 12.5 8 12.5c-2.12 0-3.879-1.168-5.168-2.457A13.134 13.134 0 0 1 1.172 8z"/>
                            <path d="M8 5.5a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5zM4.5 8a3.5 3.5 0 1 1 7 0 3.5 3.5 0 0 1-7 0z"/>
                        </svg>
                    </button>
                    <button class="btn-icon" onclick="downloadDocumento(${doc.id})" title="Descargar">
                        <svg width="16" height="16" fill="currentColor" viewBox="0 0 16 16">
                            <path d="M.5 9.9a.5.5 0 0 1 .5.5v2.5a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-2.5a.5.5 0 0 1 1 0v2.5a2 2 0 0 1-2 2H2a2 2 0 0 1-2-2v-2.5a.5.5 0 0 1 .5-.5z"/>
                            <path d="M7.646 1.146a.5.5 0 0 1 .708 0l3 3a.5.5 0 0 1-.708.708L8.5 2.707V11.5a.5.5 0 0 1-1 0V2.707L5.354 4.854a.5.5 0 1 1-.708-.708l3-3z"/>
                        </svg>
                    </button>
                    ${hasRole('ADMINISTRADOR') ? `
                        <button class="btn-icon btn-danger" onclick="deleteDocumento(${doc.id})" title="Eliminar">
                            <svg width="16" height="16" fill="currentColor" viewBox="0 0 16 16">
                                <path d="M5.5 5.5A.5.5 0 0 1 6 6v6a.5.5 0 0 1-1 0V6a.5.5 0 0 1 .5-.5zm2.5 0a.5.5 0 0 1 .5.5v6a.5.5 0 0 1-1 0V6a.5.5 0 0 1 .5-.5zm3 .5a.5.5 0 0 0-1 0v6a.5.5 0 0 0 1 0V6z"/>
                                <path fill-rule="evenodd" d="M14.5 3a1 1 0 0 1-1 1H13v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V4h-.5a1 1 0 0 1-1-1V2a1 1 0 0 1 1-1H6a1 1 0 0 1 1-1h2a1 1 0 0 1 1 1h3.5a1 1 0 0 1 1 1v1zM4.118 4L4 4.059V13a1 1 0 0 0 1 1h6a1 1 0 0 0 1-1V4.059L11.882 4H4.118zM2.5 3V2h11v1h-11z"/>
                            </svg>
                        </button>
                    ` : ''}
                </div>
            </div>
            <h3 class="documento-title">${doc.nombre_original}</h3>
            <div class="documento-meta">
                <span><strong>Tipo:</strong> ${doc.tipo_archivo}</span>
                <span><strong>Tamaño:</strong> ${formatFileSize(doc.tamano)}</span>
                <span><strong>Categoría:</strong> ${doc.categoria}</span>
            </div>
            <div class="documento-meta">
                <span><strong>Estado:</strong> <span class="estado-${doc.estado.toLowerCase()}">${doc.estado}</span></span>
                <span><strong>Fecha:</strong> ${formatDate(doc.fecha_creacion)}</span>
            </div>
            ${doc.descripcion ? `<p class="documento-description">${doc.descripcion}</p>` : ''}
            ${doc.etiquetas ? `<div class="documento-tags">${doc.etiquetas.split(',').map(tag => `<span class="tag">${tag.trim()}</span>`).join('')}</div>` : ''}
        </div>
    `).join('');
}

function getFileIcon(tipo) {
    const icons = {
        'PDF': '📄',
        'DOCX': '📝',
        'DOC': '📝',
        'XLSX': '📊',
        'XLS': '📊'
    };
    return icons[tipo] || '📎';
}

function filterDocumentos() {
    const searchTerm = document.getElementById('searchInput').value.toLowerCase();
    const tipoFilter = document.getElementById('tipoFilter').value;
    const estadoFilter = document.getElementById('estadoFilter').value;
    const cards = document.querySelectorAll('.documento-card');

    cards.forEach(card => {
        const title = card.querySelector('.documento-title').textContent.toLowerCase();
        const description = card.querySelector('.documento-description')?.textContent.toLowerCase() || '';
        const tipo = card.querySelector('.documento-meta span:first-child').textContent.split(':')[1].trim();
        const estado = card.querySelector('.estado-activo, .estado-archivado')?.textContent.toLowerCase() || '';
        
        const matchesSearch = title.includes(searchTerm) || description.includes(searchTerm);
        const matchesTipo = !tipoFilter || tipo === tipoFilter;
        const matchesEstado = !estadoFilter || estado === estadoFilter.toLowerCase();
        
        card.style.display = matchesSearch && matchesTipo && matchesEstado ? 'block' : 'none';
    });
}

// File upload handling
function openUploadModal() {
    document.getElementById('uploadModal').style.display = 'flex';
    resetUploadForm();
}

function resetUploadForm() {
    document.getElementById('uploadForm').reset();
    document.getElementById('fileInfo').style.display = 'none';
    document.getElementById('uploadArea').style.display = 'block';
    selectedFile = null;
}

let selectedFile = null;

function handleDragOver(e) {
    e.preventDefault();
    e.stopPropagation();
    e.currentTarget.classList.add('drag-over');
}

function handleDrop(e) {
    e.preventDefault();
    e.stopPropagation();
    e.currentTarget.classList.remove('drag-over');
    
    const files = e.dataTransfer.files;
    if (files.length > 0) {
        handleFile(files[0]);
    }
}

function handleFileSelect(e) {
    const file = e.target.files[0];
    if (file) {
        handleFile(file);
    }
}

function handleFile(file) {
    // Validate file
    const validTypes = ['application/pdf', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', 
                       'application/msword', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', 
                       'application/vnd.ms-excel'];
    const maxSize = 10 * 1024 * 1024; // 10MB
    
    if (!validTypes.includes(file.type)) {
        showNotification('Tipo de archivo no permitido', 'error');
        return;
    }
    
    if (file.size > maxSize) {
        showNotification('El archivo excede el tamaño máximo de 10MB', 'error');
        return;
    }
    
    selectedFile = file;
    displayFileInfo(file);
}

function displayFileInfo(file) {
    const fileInfo = document.getElementById('fileInfo');
    const fileName = document.getElementById('fileName');
    const fileSize = document.getElementById('fileSize');
    const fileIcon = document.getElementById('fileIcon');
    
    fileName.textContent = file.name;
    fileSize.textContent = formatFileSize(file.size);
    fileIcon.textContent = getFileIcon(getFileExtension(file.name));
    
    document.getElementById('uploadArea').style.display = 'none';
    fileInfo.style.display = 'block';
}

function removeFile() {
    selectedFile = null;
    document.getElementById('fileInfo').style.display = 'none';
    document.getElementById('uploadArea').style.display = 'block';
    document.getElementById('fileInput').value = '';
}

function getFileExtension(filename) {
    return filename.split('.').pop().toUpperCase();
}

function formatFileSize(bytes) {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
}

async function handleUpload(e) {
    e.preventDefault();
    
    if (!selectedFile) {
        showNotification('Por favor selecciona un archivo', 'error');
        return;
    }
    
    const formData = new FormData();
    formData.append('archivo', selectedFile);
    formData.append('descripcion', document.getElementById('descripcion').value);
    formData.append('categoria', document.getElementById('categoria').value);
    formData.append('etiquetas', document.getElementById('etiquetas').value);
    
    try {
        const submitBtn = document.getElementById('submitUpload');
        submitBtn.disabled = true;
        submitBtn.textContent = 'Subiendo...';
        
        const response = await apiCall('/api/documentos', {
            method: 'POST',
            body: formData
        });
        
        if (response.ok) {
            showNotification('Documento subido exitosamente', 'success');
            document.getElementById('uploadModal').style.display = 'none';
            loadDocumentos();
        } else {
            const error = await response.json();
            throw new Error(error.message || 'Error al subir el archivo');
        }
    } catch (error) {
        console.error('Error uploading file:', error);
        showNotification(error.message || 'Error al subir el archivo', 'error');
    } finally {
        const submitBtn = document.getElementById('submitUpload');
        submitBtn.disabled = false;
        submitBtn.textContent = 'Subir Documento';
    }
}

async function viewDocumento(id) {
    try {
        const response = await apiCall(`/api/documentos/${id}`);
        const documento = await response.json();
        
        const modal = document.getElementById('viewModal');
        const title = document.getElementById('viewTitle');
        const content = document.getElementById('viewContent');
        const downloadBtn = document.getElementById('downloadBtn');
        
        title.textContent = documento.nombre_original;
        downloadBtn.href = `/api/documentos/${id}/descargar`;
        
        content.innerHTML = `
            <div class="documento-detail">
                <div class="detail-section">
                    <h4>Información General</h4>
                    <p><strong>Nombre:</strong> ${documento.nombre_original}</p>
                    <p><strong>Tipo:</strong> ${documento.tipo_archivo}</p>
                    <p><strong>Tamaño:</strong> ${formatFileSize(documento.tamano)}</p>
                    <p><strong>Categoría:</strong> ${documento.categoria}</p>
                    <p><strong>Estado:</strong> <span class="estado-${documento.estado.toLowerCase()}">${documento.estado}</span></p>
                </div>
                
                <div class="detail-section">
                    <h4>Fechas</h4>
                    <p><strong>Creación:</strong> ${formatDate(documento.fecha_creacion)}</p>
                    <p><strong>Última modificación:</strong> ${formatDate(documento.fecha_modificacion)}</p>
                </div>
                
                ${documento.descripcion ? `
                    <div class="detail-section">
                        <h4>Descripción</h4>
                        <p>${documento.descripcion}</p>
                    </div>
                ` : ''}
                
                ${documento.etiquetas ? `
                    <div class="detail-section">
                        <h4>Etiquetas</h4>
                        <div class="documento-tags">
                            ${documento.etiquetas.split(',').map(tag => `<span class="tag">${tag.trim()}</span>`).join('')}
                        </div>
                    </div>
                ` : ''}
            </div>
        `;
        
        modal.style.display = 'flex';
    } catch (error) {
        console.error('Error loading documento:', error);
        showNotification('Error al cargar el documento', 'error');
    }
}

async function downloadDocumento(id) {
    try {
        window.open(`/api/documentos/${id}/descargar`, '_blank');
    } catch (error) {
        console.error('Error downloading documento:', error);
        showNotification('Error al descargar el documento', 'error');
    }
}

async function deleteDocumento(id) {
    if (!confirm('¿Está seguro de eliminar este documento?')) {
        return;
    }
    
    try {
        const response = await apiCall(`/api/documentos/${id}`, {
            method: 'DELETE'
        });
        
        if (response.ok) {
            showNotification('Documento eliminado exitosamente', 'success');
            loadDocumentos();
        } else {
            throw new Error('Error al eliminar');
        }
    } catch (error) {
        console.error('Error deleting documento:', error);
        showNotification('Error al eliminar el documento', 'error');
    }
}

// Utility functions
function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('es-ES', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
}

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

function showLoading(containerId) {
    document.getElementById(containerId).innerHTML = '<div class="loading">Cargando...</div>';
}