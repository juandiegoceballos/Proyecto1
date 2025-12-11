// Document Management Module
document.addEventListener('DOMContentLoaded', function () {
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

    // Search
    document.getElementById('searchInput').addEventListener('input', debounce(filterDocumentos, 300));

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
}

async function loadDocumentos() {
    try {
        showLoading('documentosList');

        const documentos = await getDocuments();

        displayDocumentos(documentos);
    } catch (error) {
        console.error('Error loading documentos:', error);
        showError('Error al cargar los documentos');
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
                <div class="documento-icon">
                    ${getFileIcon(doc.nombreOriginal || 'DOC')}
                </div>
            </div>
            <h3 class="documento-title">${doc.nombreOriginal || 'Documento'}</h3>
            <div class="documento-meta">
                <span><strong>Ruta:</strong> ${doc.nombreOriginal || 'N/A'}</span>
            </div>
            <div class="documento-meta">
                <span><strong>Fecha:</strong> ${doc.fechaCarga ? formatDate(doc.fechaCarga) : 'N/A'}</span>
            </div>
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
    const cards = document.querySelectorAll('.documento-card');

    cards.forEach(card => {
        const title = card.querySelector('.documento-title').textContent.toLowerCase();

        const matchesSearch = title.includes(searchTerm);

        card.style.display = matchesSearch ? 'block' : 'none';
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
    // Basic validation
    const maxSize = 10 * 1024 * 1024; // 10MB

    if (file.size > maxSize) {
        showError('El archivo excede el tamaño máximo de 10MB');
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
        showError('Por favor selecciona un archivo');
        return;
    }

    try {
        const submitBtn = document.getElementById('submitUpload');
        submitBtn.disabled = true;
        submitBtn.textContent = 'Subiendo...';

        const anexo = await uploadDocument(selectedFile);
        showSuccess('Documento subido exitosamente');

        document.getElementById('uploadModal').style.display = 'none';
        resetUploadForm();

        // Add new document to UI immediately instead of reloading
        const container = document.getElementById('documentosList');
        if (container.querySelector('.empty-state')) {
            container.innerHTML = '';
        }

        const newDocCard = `
            <div class="documento-card" data-id="${anexo.id}">
                <div class="documento-header">
                    <div class="documento-icon">
                        ${getFileIcon(anexo.nombreOriginal || 'DOC')}
                    </div>
                </div>
                <h3 class="documento-title">${anexo.nombreOriginal || 'Documento'}</h3>
                <div class="documento-meta">
                    <span><strong>Ruta:</strong> ${anexo.nombreOriginal || 'N/A'}</span>
                </div>
                <div class="documento-meta">
                    <span><strong>Fecha:</strong> ${anexo.fechaCarga ? formatDate(anexo.fechaCarga) : 'N/A'}</span>
                </div>
            </div>
        `;
        container.insertAdjacentHTML('afterbegin', newDocCard);

    } catch (error) {
        console.error('Error uploading file:', error);
        showError(error.message || 'Error al subir el archivo');
    } finally {
        const submitBtn = document.getElementById('submitUpload');
        submitBtn.disabled = false;
        submitBtn.textContent = 'Subir Anexo';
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
