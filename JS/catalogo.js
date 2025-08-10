document.addEventListener('DOMContentLoaded', () => {
    // Variables de estado
    const state = {
        currentLevel: 'carreras',
        selectedCarrera: null,
        selectedCuatrimestre: null,
        selectedParcial: null,
        temas: [],
        filteredTemas: [],
        isLoading: false
    };

    // Elementos del DOM
    const elements = {
        breadcrumb: document.getElementById('breadcrumb'),
        carrerasList: document.getElementById('carrerasList'),
        cuatrimestresList: document.getElementById('cuatrimestresList'),
        parcialesList: document.getElementById('parcialesList'),
        temasContainer: document.getElementById('temasContainer'),
        resultsTitle: document.getElementById('resultsTitle'),
        resultsCount: document.getElementById('resultsCount'),
        searchInput: document.getElementById('searchInput'),
        adminButton: document.getElementById('adminButton'),
        temaModal: document.getElementById('temaModal'),
        closeModal: document.getElementById('closeModal'),
        modalTemaTitle: document.getElementById('modalTemaTitle'),
        modalTemaCarrera: document.getElementById('modalTemaCarrera'),
        modalTemaCuatrimestre: document.getElementById('modalTemaCuatrimestre'),
        modalTemaParcial: document.getElementById('modalTemaParcial'),
        modalTemaDescripcion: document.getElementById('modalTemaDescripcion'),
        modalTemaLink: document.getElementById('modalTemaLink')
    };

    // Inicialización
    init();

    function init() {
        checkAuth();
        setupEventListeners();
        loadInitialData();
    }

    function checkAuth() {
        const userData = localStorage.getItem('user');
        if (!userData) {
            window.location.href = '/login.html';
            return;
        }

        const user = JSON.parse(userData);
        if (user.role === 'Adm' || user.role === 'admin') {
            elements.adminButton.style.display = 'inline-block';
        }
    }

    function setupEventListeners() {
        elements.searchInput.addEventListener('input', filterTemas);
        elements.closeModal.addEventListener('click', closeModal);
        window.addEventListener('click', handleOutsideModalClick);
        elements.adminButton.addEventListener('click', () => {
            window.location.href = '/user_adm.html';
        });
        elements.breadcrumb.addEventListener('click', handleBreadcrumbClick);
    }

    function loadInitialData() {
        loadCarreras();
    }

    // Función para cargar carreras
    async function loadCarreras() {
        if (state.isLoading) return;
        state.isLoading = true;
        
        try {
            showLoadingState('carrerasList', 'Cargando carreras...');
            
            const response = await fetch('/api/carreras');
            if (!response.ok) throw new Error('Error al cargar carreras');
            
            const carreras = await response.json();
            renderCarreras(carreras);
            
            // Actualizar estado
            state.currentLevel = 'carreras';
            state.selectedCarrera = null;
            state.selectedCuatrimestre = null;
            state.selectedParcial = null;
            state.temas = [];
            state.filteredTemas = [];
            
            updateBreadcrumb();
            updateLevelPanels();
            updateResultsHeader();
            
        } catch (error) {
            console.error('Error:', error);
            showErrorState('carrerasList', 'Error al cargar carreras', loadCarreras);
        } finally {
            state.isLoading = false;
        }
    }

    // Renderizar carreras
    function renderCarreras(carreras) {
        elements.carrerasList.innerHTML = '';
        
        if (carreras.length === 0) {
            showEmptyState('carrerasList', 'No hay carreras disponibles');
            return;
        }
        
        carreras.forEach(carrera => {
            const card = document.createElement('div');
            card.className = 'item-card';
            card.innerHTML = `
                <h3><i class="bi bi-mortarboard"></i> ${carrera.nombre}</h3>
                <p>ID: ${carrera.id}</p>
            `;
            
            card.addEventListener('click', () => {
                state.selectedCarrera = carrera;
                loadCuatrimestres(carrera.id);
            });
            
            elements.carrerasList.appendChild(card);
        });
    }

    // Cargar cuatrimestres
    async function loadCuatrimestres(carreraId) {
        if (state.isLoading) return;
        state.isLoading = true;
        
        try {
            showLoadingState('cuatrimestresList', 'Cargando cuatrimestres...');
            
            const response = await fetch(`/api/cuatrimestres?carrera=${carreraId}`);
            if (!response.ok) throw new Error('Error al cargar cuatrimestres');
            
            const cuatrimestres = await response.json();
            renderCuatrimestres(cuatrimestres);
            
            // Actualizar estado
            state.currentLevel = 'cuatrimestres';
            state.selectedCuatrimestre = null;
            state.selectedParcial = null;
            state.temas = [];
            state.filteredTemas = [];
            
            updateBreadcrumb();
            updateLevelPanels();
            updateResultsHeader();
            
        } catch (error) {
            console.error('Error:', error);
            showErrorState('cuatrimestresList', 'Error al cargar cuatrimestres', () => loadCuatrimestres(carreraId));
        } finally {
            state.isLoading = false;
        }
    }

    // Renderizar cuatrimestres
    function renderCuatrimestres(cuatrimestres) {
        elements.cuatrimestresList.innerHTML = '';
        
        if (cuatrimestres.length === 0) {
            showEmptyState('cuatrimestresList', 'No hay cuatrimestres para esta carrera');
            return;
        }
        
        cuatrimestres.forEach(cuatri => {
            const card = document.createElement('div');
            card.className = 'item-card';
            card.innerHTML = `
                <h3><i class="bi bi-calendar3"></i> Cuatrimestre ${cuatri.numero}</h3>
                <p>ID: ${cuatri.id}</p>
            `;
            
            card.addEventListener('click', () => {
                state.selectedCuatrimestre = cuatri;
                loadParciales();
            });
            
            elements.cuatrimestresList.appendChild(card);
        });
    }

    // Cargar parciales
    function loadParciales() {
        if (state.isLoading) return;
        
        const parciales = [
            { id: 1, numero: 1 },
            { id: 2, numero: 2 },
            { id: 3, numero: 3 }
        ];
        
        renderParciales(parciales);
        
        // Actualizar estado
        state.currentLevel = 'parciales';
        state.selectedParcial = null;
        state.temas = [];
        state.filteredTemas = [];
        renderTemas(); // Limpiar temas anteriores
        
        updateBreadcrumb();
        updateLevelPanels();    
        updateResultsHeader();
    }

    // Renderizar parciales
    function renderParciales(parciales) {
        elements.parcialesList.innerHTML = '';
        
        parciales.forEach(parcial => {
            const card = document.createElement('div');
            card.className = `item-card ${state.selectedParcial?.id === parcial.id ? 'selected' : ''}`;
            card.innerHTML = `
                <h3><i class="bi bi-journal-bookmark"></i> Parcial ${parcial.numero}</h3>
            `;
            
            card.addEventListener('click', () => {
                state.selectedParcial = parcial;
                state.temas = [];  // Limpiar temas anteriores
                state.filteredTemas = [];
                loadTemas();    // Cargar nuevos temas
                
                // Resaltar el parcial seleccionado
                document.querySelectorAll('#parcialesList .item-card').forEach(c => {
                    c.classList.remove('selected');
                });
                card.classList.add('selected');
                
                // Actualizar UI
                updateBreadcrumb();
                updateResultsHeader();
            });
            
            elements.parcialesList.appendChild(card);
        });
    }

    // Cargar temas
    async function loadTemas() {
        if (state.isLoading) return;
        state.isLoading = true;
        
        try {
            showLoadingState('temasContainer', 'Cargando temas...');
            
            const { selectedCarrera, selectedCuatrimestre, selectedParcial } = state;
            const response = await fetch(`/api/temas/filtrados?carrera=${selectedCarrera.id}&cuatrimestre=${selectedCuatrimestre.id}&parcial=${selectedParcial.id}`);
            
            if (!response.ok) throw new Error('Error al cargar temas');
            
            const temas = await response.json();
            state.temas = temas;
            state.filteredTemas = [...temas];
            
            // Actualizar UI
            updateBreadcrumb();
            updateResultsHeader();
            renderTemas();
            
        } catch (error) {
            console.error('Error:', error);
            showErrorState('temasContainer', 'Error al cargar temas', loadTemas);
        } finally {
            state.isLoading = false;
        }
    }

    // Renderizar temas
    function renderTemas() {
        elements.temasContainer.innerHTML = '';
        
        if (state.filteredTemas.length === 0) {
            const message = elements.searchInput.value.trim() === '' 
                ? 'No hay temas disponibles para este parcial' 
                : 'No se encontraron temas que coincidan con la búsqueda';
            showEmptyState('temasContainer', message);
            return;
        }
        
        state.filteredTemas.forEach(tema => {
            const card = document.createElement('div');
            card.className = 'tema-card';
            card.innerHTML = `
                <h3>${tema.nombre}</h3>
                <div class="tema-materia">${tema.materia || 'Sin materia especificada'}</div>
                <div class="tema-descripcion">${tema.descripcion ? tema.descripcion.substring(0, 150) + (tema.descripcion.length > 150 ? '...' : '') : 'Sin descripción'}</div>
                <div class="tema-actions">
                    <div class="tema-meta">
                        <span>${tema.carrera_nombre || tema.carrera || 'Sin carrera'}</span>
                        <span>Cuatrimestre ${tema.cuatrimestre_numero || tema.cuatrimestre || 'N/A'}</span>
                        <span>Parcial ${tema.parcial_numero || tema.parcial || 'N/A'}</span>
                    </div>
                    <button class="button button-outline ver-detalle">Ver más</button>
                </div>
            `;
            
            card.querySelector('.ver-detalle').addEventListener('click', (e) => {
                e.stopPropagation();
                showTemaDetails(tema);
            });
            
            card.addEventListener('click', () => {
                if (tema.url) {
                    window.open(tema.url, '_blank');
                }
            });
            
            elements.temasContainer.appendChild(card);
        });
    }

    // Filtrar temas
    function filterTemas() {
        const searchTerm = elements.searchInput.value.trim().toLowerCase();
        
        // Si no hay término de búsqueda, mostrar temas normales
        if (searchTerm === '') {
            if (state.selectedParcial) {
                state.filteredTemas = [...state.temas];
            } else {
                // Si no hay parcial seleccionado, no hay nada que filtrar
                state.filteredTemas = [];
            }
        } else {
            // Si hay un término de búsqueda, realizar búsqueda global
            performGlobalSearch(searchTerm);
            return; // Salir ya que performGlobalSearch manejará la actualización
        }
        
        updateResultsHeader();
        renderTemas();
    }

    async function performGlobalSearch(searchTerm) {
        if (state.isLoading) return;
        state.isLoading = true;
        
        try {
            showLoadingState('temasContainer', 'Buscando temas...');
            
            const response = await fetch(`/api/catalogo/buscar?q=${encodeURIComponent(searchTerm)}`);
            if (!response.ok) throw new Error('Error en la búsqueda');
            
            const { results } = await response.json();
            state.filteredTemas = results;
            
            // Actualizar UI
            updateResultsHeader();
            renderTemas();
            
            // Cambiar el título para reflejar la búsqueda
            elements.resultsTitle.textContent = `Resultados para "${searchTerm}"`;
            elements.resultsCount.textContent = results.length > 0 
                ? `${results.length} ${results.length === 1 ? 'resultado' : 'resultados'} encontrados` 
                : 'No se encontraron resultados';
            
        } catch (error) {
            console.error('Error:', error);
            showErrorState('temasContainer', 'Error al realizar la búsqueda', () => performGlobalSearch(searchTerm));
        } finally {
            state.isLoading = false;
        }
    }

    // Mostrar detalles del tema
    function showTemaDetails(tema) {
        elements.modalTemaTitle.textContent = tema.nombre;
        elements.modalTemaCarrera.textContent = tema.carrera;
        elements.modalTemaCuatrimestre.textContent = `Cuatrimestre ${tema.cuatrimestre}`;
        elements.modalTemaParcial.textContent = `Parcial ${tema.parcial}`;
        elements.modalTemaDescripcion.textContent = tema.descripcion;
        elements.modalTemaLink.href = tema.url;
        
        elements.temaModal.style.display = 'flex';
    }

    function closeModal() {
        elements.temaModal.style.display = 'none';
    }

    function handleOutsideModalClick(e) {
        if (e.target === elements.temaModal) {
            closeModal();
        }
    }

    // Actualizar breadcrumb
    function updateBreadcrumb() {
        const breadcrumbItems = [
            { text: 'Carreras', level: 'carreras' }
        ];
        
        if (state.selectedCarrera) {
            breadcrumbItems.push({ 
                text: state.selectedCarrera.nombre, 
                level: 'cuatrimestres' 
            });
        }
        
        if (state.selectedCuatrimestre) {
            breadcrumbItems.push({ 
                text: `Cuatrimestre ${state.selectedCuatrimestre.numero}`, 
                level: 'parciales' 
            });
        }
        
        if (state.selectedParcial) {
            breadcrumbItems.push({ 
                text: `Parcial ${state.selectedParcial.numero}`, 
                level: 'temas' 
            });
        }
        
        elements.breadcrumb.innerHTML = `
            <ol>
                ${breadcrumbItems.map((item, index) => `
                    <li class="breadcrumb-item ${index === breadcrumbItems.length - 1 ? 'active' : ''}" 
                        data-level="${item.level}">
                        ${item.text}
                    </li>
                `).join('')}
            </ol>
        `;
    }

    function handleBreadcrumbClick(e) {
        const breadcrumbItem = e.target.closest('.breadcrumb-item');
        if (!breadcrumbItem || breadcrumbItem.classList.contains('active')) return;
        
        const level = breadcrumbItem.dataset.level;
        navigateToLevel(level);
    }

    // Navegar a un nivel específico
    function navigateToLevel(level) {
        if (state.currentLevel === level || state.isLoading) return;
        
        switch(level) {
            case 'carreras':
                state.selectedCarrera = null;
                state.selectedCuatrimestre = null;
                state.selectedParcial = null;
                state.temas = [];
                state.filteredTemas = [];
                loadCarreras();
                break;
                
            case 'cuatrimestres':
                state.selectedCuatrimestre = null;
                state.selectedParcial = null;
                state.temas = [];
                state.filteredTemas = [];
                loadCuatrimestres(state.selectedCarrera.id);
                break;
                
            case 'parciales':
                state.selectedParcial = null;
                state.temas = [];
                state.filteredTemas = [];
                loadParciales();
                break;
                
            case 'temas':
                if (state.selectedParcial) {
                    loadTemas();
                }
                break;
        }
    }

    // Actualizar paneles de nivel
    function updateLevelPanels() {
        // Ocultar todos los paneles primero
        document.querySelectorAll('.level-panel').forEach(panel => {
            panel.style.display = 'none';
        });
        
        // Mostrar solo el panel correspondiente al nivel actual
        const currentPanel = document.querySelector(`.level-panel[data-level="${state.currentLevel}"]`);
        if (currentPanel) {
            currentPanel.style.display = 'block';
        }
        
        // Mostrar siempre el panel de temas si hay temas cargados
        if (state.temas.length > 0) {
            document.querySelector('.level-panel[data-level="temas"]').style.display = 'block';
        }
    }

    // Actualizar encabezado de resultados
    function updateResultsHeader() {
        if (!state.selectedCarrera) {
            elements.resultsTitle.textContent = 'Seleccione una carrera para comenzar';
            elements.resultsCount.textContent = '';
            return;
        }
        
        let title = `Contenidos para ${state.selectedCarrera.nombre}`;
        
        if (state.selectedCuatrimestre) {
            title += ` - Cuatrimestre ${state.selectedCuatrimestre.numero}`;
        }
        
        if (state.selectedParcial) {
            title += ` - Parcial ${state.selectedParcial.numero}`;
        }
        
        elements.resultsTitle.textContent = title;
        
        if (state.filteredTemas.length > 0) {
            elements.resultsCount.textContent = `${state.filteredTemas.length} ${state.filteredTemas.length === 1 ? 'tema' : 'temas'} encontrado${state.filteredTemas.length === 1 ? '' : 's'}`;
        } else {
            elements.resultsCount.textContent = '';
        }
    }

    // Mostrar estados
    function showLoadingState(containerId, message) {
        const container = containerId === 'temasContainer' ? elements.temasContainer : elements[containerId];
        container.innerHTML = `
            <div class="loading-state">
                <i class="bi bi-arrow-repeat"></i>
                <p>${message}</p>
            </div>
        `;
    }

    function showErrorState(containerId, message, retryCallback) {
        const container = containerId === 'temasContainer' ? elements.temasContainer : elements[containerId];
        container.innerHTML = `
            <div class="error-state">
                <i class="bi bi-exclamation-triangle"></i>
                <p>${message}</p>
                ${retryCallback ? '<button class="button button-outline" id="retryButton">Reintentar</button>' : ''}
            </div>
        `;
        
        if (retryCallback) {
            document.getElementById('retryButton').addEventListener('click', retryCallback);
        }
    }

    function showEmptyState(containerId, message, hint = '') {
        const container = containerId === 'temasContainer' ? elements.temasContainer : elements[containerId];
        container.innerHTML = `
            <div class="empty-state">
                <i class="bi bi-book"></i>
                <p>${message}</p>
                ${hint ? `<p class="empty-hint">${hint}</p>` : ''}
            </div>
        `;
    }
});