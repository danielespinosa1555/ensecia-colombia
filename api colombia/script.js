// API URLs
const API_BASE = 'https://api-colombia.com/api/v1';
const API_DEPARTAMENTOS = `${API_BASE}/Department`;
const API_TURISTICOS = `${API_BASE}/TouristicAttraction`;

// CONFIGURACIÓN: Cantidad de elementos a mostrar
const CANTIDAD_DEPARTAMENTOS = 10;
const CANTIDAD_SITIOS_TURISTICOS = 10;

// Variables globales
let departamentosData = [];
let turisticosData = [];
let map = null;
let markersLayer = null;

// Coordenadas de capitales de departamentos (TODAS)
const coordenadasDepartamentos = {
    'Amazonas': [-4.2144, -69.9406],
    'Antioquia': [6.2476, -75.5658],
    'Arauca': [7.0902, -70.7617],
    'Archipiélago de San Andrés, Providencia y Santa Catalina': [12.5847, -81.7006],
    'Atlántico': [10.9639, -74.7964],
    'Bogotá D.C.': [4.7110, -74.0721],
    'Bolívar': [10.3910, -75.4794],
    'Boyacá': [5.5353, -73.3678],
    'Caldas': [5.0689, -75.5174],
    'Caquetá': [1.6144, -75.6062],
    'Casanare': [5.3356, -72.3959],
    'Cauca': [2.4448, -76.6147],
    'Cesar': [10.4631, -73.2532],
    'Chocó': [5.6983, -76.6589],
    'Córdoba': [8.7479, -75.8814],
    'Cundinamarca': [4.7110, -74.0721],
    'Guainía': [2.5667, -67.9333],
    'Guaviare': [2.5667, -72.6333],
    'Huila': [2.9273, -75.2819],
    'La Guajira': [11.5448, -72.9070],
    'Magdalena': [11.2408, -74.1990],
    'Meta': [4.1420, -73.6266],
    'Nariño': [1.2136, -77.2811],
    'Norte de Santander': [7.8939, -72.5078],
    'Putumayo': [0.4969, -76.8906],
    'Quindío': [4.5389, -75.6611],
    'Risaralda': [4.8133, -75.6961],
    'Santander': [7.1193, -73.1227],
    'Sucre': [9.3047, -75.3978],
    'Tolima': [4.4389, -75.2322],
    'Valle del Cauca': [3.4516, -76.5320],
    'Vaupés': [1.2500, -70.2333],
    'Vichada': [6.2667, -67.4333]
};

// Inicialización
document.addEventListener('DOMContentLoaded', () => {
    initNavigation();
    loadData();
});

// Navegación entre secciones
function initNavigation() {
    const navButtons = document.querySelectorAll('.nav-btn');
    const sections = document.querySelectorAll('.section');

    navButtons.forEach(button => {
        button.addEventListener('click', () => {
            const sectionName = button.dataset.section;
            
            // Actualizar botones activos
            navButtons.forEach(btn => btn.classList.remove('active'));
            button.classList.add('active');
            
            // Mostrar sección correspondiente
            sections.forEach(section => {
                section.classList.remove('active');
                if (section.id === `${sectionName}-section`) {
                    section.classList.add('active');
                    
                    // Inicializar mapa cuando se muestra la sección
                    if (sectionName === 'mapa' && !map) {
                        setTimeout(() => initMap(), 100);
                    }
                }
            });

            // Scroll suave al inicio
            window.scrollTo({ top: 0, behavior: 'smooth' });
        });
    });
}

// Inicializar mapa
function initMap() {
    if (map) return; // Si ya existe, no crear otro
    
    // Centro de Colombia
    const colombiaCenter = [4.5709, -74.2973];
    
    // Crear mapa
    map = L.map('map').setView(colombiaCenter, 6);
    
    // Agregar capa de mapa
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '© OpenStreetMap contributors',
        maxZoom: 18,
    }).addTo(map);
    
    // Crear capa para marcadores
    markersLayer = L.layerGroup().addTo(map);
    
    // Agregar marcadores de departamentos
    addDepartmentMarkers();
}

// Agregar marcadores de departamentos
function addDepartmentMarkers() {
    let markerCount = 0;
    
    // Usar solo los primeros 10 departamentos para el mapa
    const departamentosParaMapa = departamentosData.slice(0, CANTIDAD_DEPARTAMENTOS);
    
    departamentosParaMapa.forEach(dept => {
        const coords = coordenadasDepartamentos[dept.name];
        
        if (coords) {
            // Icono personalizado
            const customIcon = L.divIcon({
                className: 'custom-marker',
                html: `<div style="background: #2B5F75; color: white; width: 30px; height: 30px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 16px; box-shadow: 0 2px 8px rgba(0,0,0,0.3);">📍</div>`,
                iconSize: [30, 30],
                iconAnchor: [15, 15]
            });
            
            const marker = L.marker(coords, { icon: customIcon }).addTo(markersLayer);
            
            // Popup con información
            marker.bindPopup(`
                <div style="min-width: 200px;">
                    <h3 class="popup-title">${dept.name}</h3>
                    <p class="popup-description">
                        <strong>Capital:</strong> ${dept.cityCapital?.name || 'N/A'}<br>
                        <strong>Región:</strong> ${dept.regionName || 'N/A'}
                    </p>
                </div>
            `);
            
            markerCount++;
        }
    });
    
    // Actualizar contador
    document.getElementById('places-count').textContent = markerCount;
}

// Cargar datos desde la API
async function loadData() {
    const loading = document.getElementById('loading');
    const error = document.getElementById('error');
    
    try {
        loading.style.display = 'block';
        error.style.display = 'none';
        
        console.log('🔄 Cargando datos de la API...');
        
        // Cargar departamentos y sitios turísticos
        const [deptResponse, turisticosResponse] = await Promise.all([
            fetch(API_DEPARTAMENTOS),
            fetch(API_TURISTICOS)
        ]);
        
        if (!deptResponse.ok || !turisticosResponse.ok) {
            throw new Error('Error al cargar los datos');
        }
        
        const departamentos = await deptResponse.json();
        const turisticos = await turisticosResponse.json();
        
        // Guardar todos los datos
        departamentosData = departamentos;
        turisticosData = turisticos;
        
        console.log(`✅ Departamentos disponibles: ${departamentosData.length}`);
        console.log(`✅ Sitios turísticos disponibles: ${turisticosData.length}`);
        console.log(`📊 Mostrando: ${CANTIDAD_DEPARTAMENTOS} departamentos y ${CANTIDAD_SITIOS_TURISTICOS} sitios`);
        
        // Actualizar contador
        document.getElementById('dept-count').textContent = CANTIDAD_DEPARTAMENTOS;
        
        // Renderizar con límite
        renderDepartamentos(departamentosData);
        renderTuristicos(turisticosData);
        
        loading.style.display = 'none';
        
    } catch (err) {
        console.error('❌ Error:', err);
        loading.style.display = 'none';
        error.style.display = 'block';
    }
}

// Renderizar departamentos (LIMITADO A 10)
// Campos: Nombre, Capital, Región, Descripción
function renderDepartamentos(departamentos) {
    const grid = document.getElementById('departamentos-grid');
    grid.innerHTML = '';
    
    // LIMITAR A SOLO LOS PRIMEROS 10 DEPARTAMENTOS
    const departamentosLimitados = departamentos.slice(0, CANTIDAD_DEPARTAMENTOS);
    
    departamentosLimitados.forEach(dept => {
        const card = document.createElement('div');
        card.className = 'card';
        card.innerHTML = `
            <div class="card-header">
                <h3 class="card-title">${dept.name || 'Sin nombre'}</h3>
                <p class="card-subtitle">Capital: ${dept.cityCapital?.name || 'N/A'}</p>
            </div>
            <div class="card-body">
                <div class="card-info">
                    <span class="card-label">Región:</span>
                    <span class="card-value">${dept.regionName || 'N/A'}</span>
                </div>
                ${dept.description ? `
                    <div class="card-description">
                        <strong>Descripción:</strong> ${dept.description}
                    </div>
                ` : ''}
            </div>
        `;
        grid.appendChild(card);
    });
}

// Renderizar sitios turísticos (LIMITADO A 10)
// Campos: Nombre, Departamento, Ciudad, Descripción, Imagen
function renderTuristicos(sitios) {
    const grid = document.getElementById('turisticos-grid');
    grid.innerHTML = '';
    
    // LIMITAR A SOLO LOS PRIMEROS 10 SITIOS TURÍSTICOS
    const sitiosLimitados = sitios.slice(0, CANTIDAD_SITIOS_TURISTICOS);
    
    sitiosLimitados.forEach(sitio => {
        const card = document.createElement('div');
        card.className = 'card';
        
        // Construir HTML de la tarjeta
        let cardHTML = '';
        
        // IMAGEN (si existe)
        if (sitio.images && sitio.images.length > 0) {
            cardHTML += `
                <img src="${sitio.images[0]}" 
                     alt="${sitio.name}" 
                     class="card-image" 
                     onerror="this.style.display='none'">
            `;
        }
        
        // HEADER con NOMBRE
        cardHTML += `
            <div class="card-header">
                <h3 class="card-title">${sitio.name || 'Sin nombre'}</h3>
        `;
        
        // CIUDAD (como subtítulo)
        if (sitio.city && sitio.city.name) {
            cardHTML += `<p class="card-subtitle">📍 ${sitio.city.name}</p>`;
        }
        
        cardHTML += `</div><div class="card-body">`;
        
        // DEPARTAMENTO
        if (sitio.city && sitio.city.departmentId) {
            // Buscar el nombre del departamento
            const dept = departamentosData.find(d => d.id === sitio.city.departmentId);
            if (dept) {
                cardHTML += `
                    <div class="card-info">
                        <span class="card-label">Departamento:</span>
                        <span class="card-value">${dept.name}</span>
                    </div>
                `;
            }
        }
        
        // CIUDAD (como info adicional si existe)
        if (sitio.city && sitio.city.name) {
            cardHTML += `
                <div class="card-info">
                    <span class="card-label">Ciudad:</span>
                    <span class="card-value">${sitio.city.name}</span>
                </div>
            `;
        }
        
        // DESCRIPCIÓN
        if (sitio.description) {
            cardHTML += `
                <div class="card-description">
                    ${sitio.description}
                </div>
            `;
        }
        
        cardHTML += `</div>`;
        
        card.innerHTML = cardHTML;
        grid.appendChild(card);
    });
}

// Eventos para las tarjetas de regiones
document.addEventListener('DOMContentLoaded', () => {
    const regionCards = document.querySelectorAll('.region-card');
    
    regionCards.forEach(card => {
        card.addEventListener('click', () => {
            const region = card.dataset.region;
            
            // Filtrar departamentos por región
            const departamentosFiltrados = departamentosData.filter(dept => {
                if (!dept.regionName) return false;
                return dept.regionName.toLowerCase().includes(region.toLowerCase());
            });
            
            console.log(`🗺️ Región seleccionada: ${region}`);
            console.log(`📍 Departamentos en esta región: ${departamentosFiltrados.length}`);
            
            // Cambiar a la sección de departamentos
            document.querySelector('[data-section="departamentos"]').click();
            
            // Renderizar departamentos de esa región (también limitado a 10)
            if (departamentosFiltrados.length > 0) {
                renderDepartamentos(departamentosFiltrados);
            } else {
                renderDepartamentos(departamentosData);
            }
        });
    });
});