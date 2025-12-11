// Reports Module
document.addEventListener('DOMContentLoaded', function() {
    // Verificar autenticación
    if (!requireAuth()) {
        return;
    }

    // Check if user has admin role
    if (!hasRole('ADMINISTRADOR')) {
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
    loadReportsData();
});

async function loadReportsData() {
    try {
        const auth = getAuthState();
        if (!auth || !auth.user) {
            showError('Usuario no autenticado');
            return;
        }

        // Show loading states
        document.getElementById('totalUsuarios').textContent = 'Cargando...';
        document.getElementById('totalDocumentos').textContent = 'Cargando...';
        document.getElementById('totalPlantillas').textContent = 'Cargando...';
        document.getElementById('totalMembresias').textContent = 'Cargando...';

        // Load reports from the actual API endpoints
        const [consultasReporte, temasReporte] = await Promise.all([
            getReporteConsultasPorInstitucion(auth.user.id),
            getReporteTemasMasConsultados(auth.user.id)
        ]);

        // Display consultas por institución
        displayConsultasPorInstitucion(consultasReporte);

        // Display temas más consultados
        displayTemasMasConsultados(temasReporte);

        // Update summary cards with basic info
        updateSummaryCards(consultasReporte, temasReporte);

    } catch (error) {
        console.error('Error loading reports data:', error);
        showError('Error al cargar los datos del reporte');
    }
}

function displayConsultasPorInstitucion(reporte) {
    const tbody = document.querySelector('#usuariosTable tbody');

    if (!tbody) {
        console.error('No se encontró la tabla de usuarios');
        return;
    }

    try {
        // Parse the JSON data from the reporte
        const data = JSON.parse(reporte.datos);

        if (!data || Object.keys(data).length === 0) {
            tbody.innerHTML = '<tr><td colspan="4" style="text-align: center; padding: 2rem; color: #6b7280;">No hay datos disponibles</td></tr>';
            return;
        }

        // Convert object to array for rendering
        const instituciones = Object.entries(data).map(([institucion, cantidad]) => ({
            institucion,
            cantidad
        }));

        // Sort by cantidad descending
        instituciones.sort((a, b) => b.cantidad - a.cantidad);

        tbody.innerHTML = instituciones.map((item, index) => `
            <tr>
                <td>${item.institucion}</td>
                <td><span class="role-badge">Institución</span></td>
                <td>${item.cantidad}</td>
                <td>#${index + 1}</td>
            </tr>
        `).join('');

        // Create chart for consultas por institución
        createConsultasChart(instituciones);

    } catch (error) {
        console.error('Error parsing consultas data:', error);
        tbody.innerHTML = '<tr><td colspan="4" style="text-align: center; padding: 2rem; color: #ef4444;">Error al procesar datos</td></tr>';
    }
}

function displayTemasMasConsultados(reporte) {
    const tbody = document.querySelector('#plantillasTable tbody');

    if (!tbody) {
        console.error('No se encontró la tabla de plantillas');
        return;
    }

    try {
        // Parse the JSON data from the reporte
        const data = JSON.parse(reporte.datos);

        if (!data || Object.keys(data).length === 0) {
            tbody.innerHTML = '<tr><td colspan="4" style="text-align: center; padding: 2rem; color: #6b7280;">No hay datos disponibles</td></tr>';
            return;
        }

        // Convert object to array for rendering
        const temas = Object.entries(data).map(([tema, cantidad]) => ({
            tema,
            cantidad
        }));

        // Sort by cantidad descending
        temas.sort((a, b) => b.cantidad - a.cantidad);

        tbody.innerHTML = temas.map((item, index) => `
            <tr>
                <td>${item.tema}</td>
                <td>Documento Jurídico</td>
                <td>${item.cantidad}</td>
                <td>#${index + 1}</td>
            </tr>
        `).join('');

        // Create chart for temas más consultados
        createTemasChart(temas);

    } catch (error) {
        console.error('Error parsing temas data:', error);
        tbody.innerHTML = '<tr><td colspan="4" style="text-align: center; padding: 2rem; color: #ef4444;">Error al procesar datos</td></tr>';
    }
}

function updateSummaryCards(consultasReporte, temasReporte) {
    try {
        const consultasData = JSON.parse(consultasReporte.datos);
        const temasData = JSON.parse(temasReporte.datos);

        // Count total institutions
        const totalInstituciones = Object.keys(consultasData).length;
        document.getElementById('totalUsuarios').textContent = totalInstituciones;

        // Count total consultas
        const totalConsultas = Object.values(consultasData).reduce((sum, val) => sum + val, 0);
        document.getElementById('totalDocumentos').textContent = totalConsultas;

        // Count total temas
        const totalTemas = Object.keys(temasData).length;
        document.getElementById('totalPlantillas').textContent = totalTemas;

        // Count total documents by tema
        const totalDocumentosTemas = Object.values(temasData).reduce((sum, val) => sum + val, 0);
        document.getElementById('totalMembresias').textContent = totalDocumentosTemas;

    } catch (error) {
        console.error('Error updating summary cards:', error);
        document.getElementById('totalUsuarios').textContent = 'N/A';
        document.getElementById('totalDocumentos').textContent = 'N/A';
        document.getElementById('totalPlantillas').textContent = 'N/A';
        document.getElementById('totalMembresias').textContent = 'N/A';
    }
}

function createConsultasChart(data) {
    const canvas = document.getElementById('documentosChart');
    if (!canvas) return;

    const ctx = canvas.getContext('2d');

    // Clear previous chart
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    if (!data || data.length === 0) {
        ctx.fillStyle = '#6b7280';
        ctx.font = '14px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('No hay datos disponibles', canvas.width / 2, canvas.height / 2);
        return;
    }

    // Take top 6 institutions
    const topData = data.slice(0, 6);

    // Simple bar chart implementation
    const padding = 40;
    const barWidth = (canvas.width - padding * 2) / topData.length - 10;
    const maxValue = Math.max(...topData.map(d => d.cantidad));
    const chartHeight = canvas.height - padding * 2;

    // Draw axes
    ctx.strokeStyle = '#e5e7eb';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(padding, padding);
    ctx.lineTo(padding, canvas.height - padding);
    ctx.lineTo(canvas.width - padding, canvas.height - padding);
    ctx.stroke();

    // Draw bars
    topData.forEach((item, index) => {
        const barHeight = (item.cantidad / maxValue) * chartHeight;
        const x = padding + index * (barWidth + 10) + 5;
        const y = canvas.height - padding - barHeight;

        // Bar
        ctx.fillStyle = '#3b82f6';
        ctx.fillRect(x, y, barWidth, barHeight);

        // Value label
        ctx.fillStyle = '#374151';
        ctx.font = '12px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(item.cantidad.toString(), x + barWidth / 2, y - 5);

        // Institution label (truncated)
        const label = item.institucion.length > 12 ? item.institucion.substring(0, 10) + '...' : item.institucion;
        ctx.save();
        ctx.translate(x + barWidth / 2, canvas.height - padding + 15);
        ctx.rotate(-Math.PI / 6);
        ctx.fillText(label, 0, 0);
        ctx.restore();
    });
}

function createTemasChart(data) {
    const canvas = document.getElementById('usuariosChart');
    if (!canvas) return;

    const ctx = canvas.getContext('2d');

    // Clear previous chart
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    if (!data || data.length === 0) {
        ctx.fillStyle = '#6b7280';
        ctx.font = '14px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('No hay datos disponibles', canvas.width / 2, canvas.height / 2);
        return;
    }

    // Take top 5 temas
    const topData = data.slice(0, 5);

    // Simple pie chart implementation
    const centerX = canvas.width / 2;
    const centerY = canvas.height / 2;
    const radius = Math.min(centerX, centerY) - 60;

    const total = topData.reduce((sum, item) => sum + item.cantidad, 0);
    let currentAngle = -Math.PI / 2;

    const colors = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6'];

    // Draw pie slices
    topData.forEach((item, index) => {
        const sliceAngle = (item.cantidad / total) * 2 * Math.PI;

        ctx.beginPath();
        ctx.moveTo(centerX, centerY);
        ctx.arc(centerX, centerY, radius, currentAngle, currentAngle + sliceAngle);
        ctx.closePath();
        ctx.fillStyle = colors[index % colors.length];
        ctx.fill();

        currentAngle += sliceAngle;
    });

    // Draw legend
    let legendY = 20;
    topData.forEach((item, index) => {
        ctx.fillStyle = colors[index % colors.length];
        ctx.fillRect(canvas.width - 150, legendY, 15, 15);

        ctx.fillStyle = '#374151';
        ctx.font = '11px sans-serif';
        ctx.textAlign = 'left';
        const label = item.tema.length > 15 ? item.tema.substring(0, 13) + '...' : item.tema;
        ctx.fillText(`${label} (${item.cantidad})`, canvas.width - 130, legendY + 12);

        legendY += 25;
    });
}
