document.addEventListener('DOMContentLoaded', async () => {
    // Configuración inicial
    let currentPage = 1;
    let totalPages = 1;
    let searchQuery = '';
    const itemsPerPage = 10;

    // Elementos del DOM
    const elements = {
        usersTable: document.getElementById('usersTable')?.getElementsByTagName('tbody')[0],
        searchInput: document.getElementById('searchInput'),
        searchBtn: document.getElementById('searchBtn'),
        refreshBtn: document.getElementById('refreshBtn'),
        prevPageBtn: document.getElementById('prevPage'),
        nextPageBtn: document.getElementById('nextPage'),
        pageInfo: document.getElementById('pageInfo'),
        logoutBtn: document.getElementById('logoutBtn'),
        editModal: document.getElementById('editModal'),
        closeModal: document.querySelector('.close-modal'),
        editUserForm: document.getElementById('editUserForm'),
        currentUser: document.getElementById('currentUser')
    };

    // Verificar elementos críticos
    if (!elements.usersTable || !elements.editUserForm) {
        console.error('Elementos esenciales del DOM no encontrados');
        return;
    }

    // Verificar autenticación
    const userData = localStorage.getItem('user');
    const authToken = localStorage.getItem('authToken');
    
    if (!userData || !authToken) {
        window.location.href = '/login.html';
        return;
    }
    
    try {
        const user = JSON.parse(userData);
        if (elements.currentUser) {
            elements.currentUser.textContent = `Bienvenido, ${user.name} (${user.role})`;
        }
        
        // Verificar rol de administrador
        if (user.role !== 'Adm' && user.role !== 'admin') {
            alert('No tienes permisos para acceder a esta página');
            window.location.href = '/catalogo.html';
            return;
        }

        // Cargar datos iniciales
        await loadUsers();

    } catch (error) {
        console.error('Error al verificar autenticación:', error);
        window.location.href = '/login.html';
    }

    // Funciones de utilidad
    function showError(message) {
        console.error(message);
        alert(`Error: ${message}`);
    }

    async function fetchUsers(page = 1, search = '', status = '') {
        try {
            const url = new URL('/api/users', window.location.origin);
            url.searchParams.append('page', page);
            url.searchParams.append('limit', itemsPerPage);
            if (search) url.searchParams.append('search', search);
            if (status) url.searchParams.append('status', status);

            const response = await fetch(url, {
                headers: {
                    'Authorization': `Bearer ${authToken}`
                }
            });
            
            if (!response.ok) {
                const errorData = await response.json().catch(() => ({}));
                throw new Error(errorData.error || 'Error al obtener los usuarios');
            }
            
            return await response.json();
        } catch (error) {
            showError(error.message);
            return { users: [], total: 0 };
        }
    }

    function renderUsers(users) {
        if (!elements.usersTable) return;
        
        elements.usersTable.innerHTML = '';
        
        if (!users || users.length === 0) {
            const row = elements.usersTable.insertRow();
            const cell = row.insertCell();
            cell.colSpan = 7;
            cell.textContent = 'No se encontraron usuarios';
            cell.style.textAlign = 'center';
            return;
        }
        
        users.forEach(user => {
            const row = elements.usersTable.insertRow();
            
            // ID
            row.insertCell().textContent = user.id_user;
            
            // Nombre
            row.insertCell().textContent = user.nombre || 'N/A';
            
            // Email
            const emailCell = row.insertCell();
            emailCell.textContent = user.correo || 'N/A';
            emailCell.style.wordBreak = 'break-all';
            
            // Contraseña
            const passwordCell = row.insertCell();
            passwordCell.textContent = user.contraseña || 'N/A';
            passwordCell.style.wordBreak = 'break-all';
            
            // Rol
            const roleCell = row.insertCell();
            roleCell.textContent = user.rol || 'user';
            if (user.rol === 'Adm') {
                roleCell.style.fontWeight = 'bold';
                roleCell.style.color = '#2c3e50';
            }
            
            // Estado
            const statusCell = row.insertCell();
            statusCell.textContent = user.estado === 'activo' ? 'Activo' : 'Inactivo';
            statusCell.className = user.estado === 'activo' ? 'status-active' : 'status-inactive';
            
            // Acciones
            const actionsCell = row.insertCell();
            actionsCell.style.whiteSpace = 'nowrap';
            
            // Botón Activar/Desactivar según estado
            if (user.estado === 'inactivo') {
                const activateBtn = document.createElement('button');
                activateBtn.className = 'action-btn restore-btn';
                activateBtn.innerHTML = '<i class="fas fa-check"></i> Activar';
                activateBtn.onclick = () => activateUser(user.id_user);
                actionsCell.appendChild(activateBtn);
            } else {
                const deactivateBtn = document.createElement('button');
                deactivateBtn.className = 'action-btn delete-btn';
                deactivateBtn.innerHTML = '<i class="fas fa-times"></i> Desactivar';
                
                // Deshabilitar botón si es administrador
                if (user.rol === 'Adm' || user.rol === 'admin') {
                    deactivateBtn.disabled = true;
                    deactivateBtn.title = 'No se puede desactivar un administrador';
                    deactivateBtn.style.opacity = '0.5';
                    deactivateBtn.style.cursor = 'not-allowed';
                } else {
                    deactivateBtn.onclick = () => deactivateUser(user.id_user);
                }
                
                actionsCell.appendChild(deactivateBtn);
            }
            
            // Botón Editar
            const editBtn = document.createElement('button');
            editBtn.className = 'action-btn edit-btn';
            editBtn.innerHTML = '<i class="fas fa-edit"></i> Editar';
            editBtn.onclick = () => openEditModal(user);
            actionsCell.appendChild(editBtn);
        });
    }

    function updatePagination(total) {
        totalPages = Math.ceil(total / itemsPerPage);
        if (elements.pageInfo) {
            elements.pageInfo.textContent = `Página ${currentPage} de ${totalPages}`;
        }
        if (elements.prevPageBtn) {
            elements.prevPageBtn.disabled = currentPage === 1;
        }
        if (elements.nextPageBtn) {
            elements.nextPageBtn.disabled = currentPage === totalPages;
        }
    }

    async function loadUsers() {
        try {
            const { users, total, error } = await fetchUsers(currentPage, searchQuery);
            
            if (error) {
                showError(error);
                return;
            }
            
            renderUsers(users);
            updatePagination(total);
        } catch (error) {
            showError('Error al cargar usuarios: ' + error.message);
        }
    }

    async function activateUser(userId) {
        if (!confirm('¿Estás seguro de reactivar este usuario?')) return;
        
        try {
            const response = await fetch(`/api/users/${userId}/activate`, {
                method: 'PUT',
                headers: {
                    'Authorization': `Bearer ${authToken}`,
                    'Content-Type': 'application/json'
                }
            });
            
            if (!response.ok) {
                throw new Error('Error al reactivar el usuario');
            }
            
            await loadUsers();
        } catch (error) {
            showError(error.message);
        }
    }

    async function deactivateUser(userId) {
        try {
            // Primero obtener los datos del usuario para verificar su rol
            const userResponse = await fetch(`/api/users/${userId}`, {
                headers: {
                    'Authorization': `Bearer ${authToken}`
                }
            });
            
            if (!userResponse.ok) {
                throw new Error('Error al obtener datos del usuario');
            }
            
            const userData = await userResponse.json();
            
            // Verificar si el usuario es administrador
            if (userData.rol === 'Adm' || userData.rol === 'admin') {
                alert('No puedes desactivar una cuenta de administrador');
                return;
            }
            
            // Confirmar con el usuario
            if (!confirm('¿Estás seguro de desactivar este usuario?')) return;
            
            // Proceder con la desactivación
            const response = await fetch(`/api/users/${userId}/deactivate`, {
                method: 'PUT',
                headers: {
                    'Authorization': `Bearer ${authToken}`,
                    'Content-Type': 'application/json'
                }
            });
            
            if (!response.ok) {
                throw new Error('Error al desactivar el usuario');
            }
            
            await loadUsers();
        } catch (error) {
            showError(error.message);
        }
    }

    function openEditModal(user) {
        if (!elements.editModal) return;
        
        document.getElementById('editUserId').value = user.id_user;
        document.getElementById('editUserName').value = user.nombre || '';
        document.getElementById('editUserEmail').value = user.correo || '';
        document.getElementById('editUserRole').value = user.rol || 'user';
        
        const statusSelect = document.getElementById('editUserStatus');
        statusSelect.value = user.estado === 'activo' ? 'active' : 'inactive';
        
        // Deshabilitar cambio de estado si es administrador
        if (user.rol === 'Adm' || user.rol === 'admin') {
            statusSelect.disabled = true;
            statusSelect.title = 'No se puede desactivar un administrador';
        } else {
            statusSelect.disabled = false;
            statusSelect.title = '';
        }
        
        elements.editModal.style.display = 'flex';
    }

    async function saveUserChanges(event) {
        event.preventDefault();
        
        const userId = document.getElementById('editUserId').value;
        const name = document.getElementById('editUserName').value;
        const email = document.getElementById('editUserEmail').value;
        const role = document.getElementById('editUserRole').value;
        const status = document.getElementById('editUserStatus').value;
        
        // Convertir estado a español antes de enviar
        const estado = status === 'active' ? 'activo' : 'inactivo';
        
        try {
            // Verificar si estamos intentando desactivar un administrador
            if (role === 'Adm' && estado === 'inactivo') {
                throw new Error('No se puede desactivar una cuenta de administrador');
            }
            
            const response = await fetch(`/api/users/${userId}`, {
                method: 'PUT',
                headers: {
                    'Authorization': `Bearer ${authToken}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    nombre: name,
                    correo: email,
                    rol: role,
                    estado: estado
                })
            });
            
            const data = await response.json();
            
            if (!response.ok) {
                // Mostrar mensajes de error detallados si existen
                if (data.errors) {
                    const errorMessages = data.errors.map(err => err.msg).join(', ');
                    throw new Error(`Error de validación: ${errorMessages}`);
                }
                throw new Error(data.error || 'Error al actualizar el usuario');
            }
            
            elements.editModal.style.display = 'none';
            await loadUsers();
        } catch (error) {
            showError(error.message);
            console.error('Error detallado:', error);
        }
    }

    // Configuración de event listeners
    function setupEventListeners() {
        if (elements.searchBtn && elements.searchInput) {
            elements.searchBtn.addEventListener('click', () => {
                searchQuery = elements.searchInput.value.trim();
                currentPage = 1;
                loadUsers();
            });
            
            elements.searchInput.addEventListener('keypress', (e) => {
                if (e.key === 'Enter') {
                    searchQuery = elements.searchInput.value.trim();
                    currentPage = 1;
                    loadUsers();
                }
            });
        }
        
        if (elements.refreshBtn) {
            elements.refreshBtn.addEventListener('click', () => {
                searchQuery = '';
                if (elements.searchInput) elements.searchInput.value = '';
                currentPage = 1;
                loadUsers();
            });
        }
        
        if (elements.prevPageBtn) {
            elements.prevPageBtn.addEventListener('click', () => {
                if (currentPage > 1) {
                    currentPage--;
                    loadUsers();
                }
            });
        }
        
        if (elements.nextPageBtn) {
            elements.nextPageBtn.addEventListener('click', () => {
                if (currentPage < totalPages) {
                    currentPage++;
                    loadUsers();
                }
            });
        }
        
        if (elements.logoutBtn) {
            elements.logoutBtn.addEventListener('click', () => {
                localStorage.removeItem('authToken');
                localStorage.removeItem('user');
                window.location.href = '/login.html';
            });
        }
        
        if (elements.closeModal) {
            elements.closeModal.addEventListener('click', () => {
                if (elements.editModal) elements.editModal.style.display = 'none';
            });
        }
        
        if (elements.editUserForm) {
            elements.editUserForm.addEventListener('submit', saveUserChanges);
        }
        
        window.addEventListener('click', (e) => {
            if (elements.editModal && e.target === elements.editModal) {
                elements.editModal.style.display = 'none';
            }
        });
    }

    // Inicializar
    setupEventListeners();
});