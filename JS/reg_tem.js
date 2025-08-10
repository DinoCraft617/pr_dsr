document.addEventListener("DOMContentLoaded", () => {
    setupTabs();
    loadCarreras();
    setupFormDependencies();
    setupHandlers();
    setupCancelButtons();
});

// ================== FUNCIONES AUXILIARES ===================
function setupTabs() {
    const tabs = document.querySelectorAll('.tab-btn');
    tabs.forEach(tab => {
        tab.addEventListener('click', () => {
            document.querySelectorAll('.tab-btn, .tab-content').forEach(el => {
                el.classList.remove('active');
            });
            tab.classList.add('active');
            const tabId = tab.getAttribute('data-tab');
            document.getElementById(tabId).classList.add('active');
        });
    });
}

function setupFormDependencies() {
    // Dependencia carrera -> cuatrimestre
    document.getElementById('tema-carrera')?.addEventListener('change', function() {
        const carreraId = this.value;
        const cuatrimestreSelect = document.getElementById('tema-cuatrimestre');
        if (carreraId) {
            loadCuatrimestres(carreraId);
            cuatrimestreSelect.disabled = false;
        } else {
            cuatrimestreSelect.disabled = true;
            cuatrimestreSelect.innerHTML = '<option value="">Seleccione un cuatrimestre</option>';
        }
    });

    // Cargar parciales fijos
    loadParcialesFijos();
}

function setupCancelButtons() {
    document.getElementById('cancel-edit-carrera')?.addEventListener('click', cancelEditCarrera);
    document.getElementById('cancel-edit-cuatrimestre')?.addEventListener('click', cancelEditCuatrimestre);
    document.getElementById('cancel-edit-tema')?.addEventListener('click', cancelEditTema);
}

function createEditBtn(callback) {
    const btn = document.createElement("button");
    btn.innerHTML = '<i class="fas fa-edit"></i> Modificar';
    btn.className = "btn-edit";
    btn.addEventListener("click", callback);
    return btn;
}

function createDeleteBtn(callback) {
    const btn = document.createElement("button");
    btn.innerHTML = '<i class="fas fa-trash"></i> Eliminar';
    btn.className = "btn-delete";
    btn.addEventListener("click", callback);
    return btn;
}

function showMessage(message, type = 'success') {
    const container = document.getElementById('message-container');
    container.innerHTML = message;
    container.className = `message-container ${type}`;
    setTimeout(() => {
        container.innerHTML = '';
        container.className = 'message-container';
    }, 5000);
}

function handleApiError(error) {
    console.error("Error:", error);
    let errorMessage = "Ocurrió un error al procesar la solicitud";
    
    if (error instanceof Error) {
        errorMessage = error.message;
    } else if (typeof error === 'string') {
        errorMessage = error;
    } else if (error?.response?.data?.error) {
        errorMessage = error.response.data.error;
    }
    
    showMessage(errorMessage, 'error');
}

// ================== CARGAR DATOS ===================
function loadCarreras() {
    fetch("/api/carreras")
        .then(res => {
            if (!res.ok) throw new Error(res.statusText);
            return res.json();
        })
        .then(carreras => {
            // Actualizar selects
            const selects = [
                'cuatrimestre-carrera',
                'tema-carrera',
                'filter-carrera'
            ];
            
            selects.forEach(selectId => {
                const select = document.getElementById(selectId);
                if (!select) return;
                
                select.innerHTML = '<option value="">Seleccione una carrera</option>';
                carreras.forEach(carrera => {
                    const option = document.createElement("option");
                    option.value = carrera.id;
                    option.textContent = carrera.nombre;
                    select.appendChild(option);
                });
            });

            // Actualizar lista
            const list = document.getElementById("carreras-list");
            if (list) {
                list.innerHTML = "";
                carreras.forEach(carrera => {
                    const item = document.createElement("div");
                    item.className = "list-item";
                    
                    const nameSpan = document.createElement("span");
                    nameSpan.className = "item-name";
                    nameSpan.textContent = carrera.nombre;
                    item.appendChild(nameSpan);
                    
                    const actionsDiv = document.createElement("div");
                    actionsDiv.className = "item-actions";
                    actionsDiv.appendChild(createEditBtn(() => editCarrera(carrera)));
                    actionsDiv.appendChild(createDeleteBtn(() => deleteCarrera(carrera.id)));
                    item.appendChild(actionsDiv);
                    
                    list.appendChild(item);
                });
            }
        })
        .catch(handleApiError);
}

function loadCuatrimestres(carreraId) {
    if (!carreraId) return;
    
    return fetch(`/api/cuatrimestres?carrera=${carreraId}`)
        .then(res => {
            if (!res.ok) throw new Error(res.statusText);
            return res.json();
        })
        .then(cuatrimestres => {
            // Actualizar select en formulario de temas
            const select = document.getElementById("tema-cuatrimestre");
            if (select) {
                select.innerHTML = '<option value="">Seleccione un cuatrimestre</option>';
                select.disabled = false;
                
                cuatrimestres.forEach(cuatri => {
                    const option = document.createElement("option");
                    option.value = cuatri.id;
                    option.textContent = `Cuatrimestre ${cuatri.numero}`;
                    select.appendChild(option);
                });
            }

            // Actualizar lista
            const list = document.getElementById("cuatrimestres-list");
            if (list) {
                list.innerHTML = "";
                cuatrimestres.forEach(cuatri => {
                    const item = document.createElement("div");
                    item.className = "list-item";
                    
                    const nameSpan = document.createElement("span");
                    nameSpan.className = "item-name";
                    nameSpan.textContent = `Cuatrimestre ${cuatri.numero}`;
                    item.appendChild(nameSpan);
                    
                    const actionsDiv = document.createElement("div");
                    actionsDiv.className = "item-actions";
                    actionsDiv.appendChild(createEditBtn(() => editCuatrimestre(cuatri)));
                    actionsDiv.appendChild(createDeleteBtn(() => deleteCuatrimestre(cuatri.id)));
                    item.appendChild(actionsDiv);
                    
                    list.appendChild(item);
                });
            }
            return cuatrimestres;
        })
        .catch(handleApiError);
}

function loadParcialesFijos() {
    fetch("/api/parciales")
        .then(res => {
            if (!res.ok) throw new Error(res.statusText);
            return res.json();
        })
        .then(parciales => {
            const select = document.getElementById("tema-parcial");
            if (select) {
                select.innerHTML = '<option value="">Seleccione un parcial</option>';
                
                parciales.forEach(parcial => {
                    const option = document.createElement("option");
                    option.value = parcial.id;
                    option.textContent = `Parcial ${parcial.numero}`;
                    select.appendChild(option);
                });
            }
        })
        .catch(handleApiError);
}

function loadTemas(carreraId = null) {
    let url = "/api/temas";
    if (carreraId) url += `?carrera=${carreraId}`;
    
    fetch(url)
        .then(res => {
            if (!res.ok) throw new Error(res.statusText);
            return res.json();
        })
        .then(temas => {
            const list = document.getElementById("temas-list");
            if (!list) return;
            
            list.innerHTML = "";
            temas.forEach(tema => {
                const div = document.createElement("div");
                div.className = "tema-item";
                div.innerHTML = `
                    <div class="tema-header">
                        <h4>${tema.nombre}</h4>
                        <span class="materia">${tema.materia}</span>
                    </div>
                    <p>${tema.descripcion}</p>
                    <div class="tema-meta">
                        <span>Carrera: ${tema.carrera_nombre}</span>
                        <span>Cuatrimestre: ${tema.cuatrimestre_numero}</span>
                        <span>Parcial: ${tema.parcial_numero}</span>
                    </div>
                    <div class="tema-footer">
                        <a href="${tema.url}" target="_blank" class="tema-link">Ver archivo</a>
                        <div class="item-actions">
                            <button class="btn-edit" data-id="${tema.id}">
                                <i class="fas fa-edit"></i> Modificar
                            </button>
                            <button class="btn-delete" data-id="${tema.id}">
                                <i class="fas fa-trash"></i> Eliminar
                            </button>
                        </div>
                    </div>
                `;
                
                div.querySelector('.btn-edit').addEventListener('click', () => editTema(tema));
                div.querySelector('.btn-delete').addEventListener('click', () => deleteTema(tema.id));
                list.appendChild(div);
            });
        })
        .catch(handleApiError);
}

// ================== FUNCIONES DE EDICIÓN ===================
function editCarrera(carrera) {
    const form = document.getElementById("carrera-form");
    const nombreInput = document.getElementById("carrera-nombre");
    const submitBtn = form.querySelector("button[type='submit']");
    const cancelBtn = document.getElementById("cancel-edit-carrera");
    
    // Llenar formulario
    nombreInput.value = carrera.nombre;
    form.dataset.editingId = carrera.id;
    
    // Cambiar texto del botón
    submitBtn.innerHTML = '<i class="fas fa-save"></i> Actualizar Carrera';
    cancelBtn.style.display = 'inline-block';
    
    // Resaltar elemento en la lista
    highlightEditingItem('carreras-list', carrera.id);
}

function editCuatrimestre(cuatrimestre) {
    const form = document.getElementById("cuatrimestre-form");
    const carreraSelect = document.getElementById("cuatrimestre-carrera");
    const numeroInput = document.getElementById("cuatrimestre-numero");
    const submitBtn = form.querySelector("button[type='submit']");
    const cancelBtn = document.getElementById("cancel-edit-cuatrimestre");
    
    // Llenar formulario
    carreraSelect.value = cuatrimestre.id_carrera;
    numeroInput.value = cuatrimestre.numero;
    form.dataset.editingId = cuatrimestre.id;
    
    // Cambiar texto del botón
    submitBtn.innerHTML = '<i class="fas fa-save"></i> Actualizar Cuatrimestre';
    cancelBtn.style.display = 'inline-block';
    
    // Resaltar elemento en la lista
    highlightEditingItem('cuatrimestres-list', cuatrimestre.id);
}

async function editTema(tema) {
    const form = document.getElementById("tema-form");
    const submitBtn = form.querySelector("button[type='submit']");
    const cancelBtn = document.getElementById("cancel-edit-tema");
    
    // Llenar formulario
    document.getElementById("tema-nombre").value = tema.nombre;
    document.getElementById("tema-descripcion").value = tema.descripcion;
    document.getElementById("tema-materia").value = tema.materia;
    document.getElementById("tema-url").value = tema.url;
    document.getElementById("tema-carrera").value = tema.id_carrera;
    
    // Cargar cuatrimestres y seleccionar el correcto
    await loadCuatrimestres(tema.id_carrera);
    document.getElementById("tema-cuatrimestre").value = tema.id_cuatri;
    
    document.getElementById("tema-parcial").value = tema.id_par;
    form.dataset.editingId = tema.id;
    
    // Cambiar texto del botón
    submitBtn.innerHTML = '<i class="fas fa-save"></i> Actualizar Tema';
    cancelBtn.style.display = 'inline-block';
    
    // Resaltar elemento en la lista
    highlightEditingItem('temas-list', tema.id);
}

function highlightEditingItem(listId, itemId) {
    const list = document.getElementById(listId);
    if (!list) return;
    
    // Quitar resaltado previo
    list.querySelectorAll('.editing').forEach(el => {
        el.classList.remove('editing');
    });
    
    // Resaltar nuevo elemento
    const item = list.querySelector(`[data-id="${itemId}"]`)?.closest('.list-item, .tema-item');
    if (item) {
        item.classList.add('editing');
        item.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
}

// ================== FUNCIONES DE CANCELAR EDICIÓN ===================
function cancelEditCarrera() {
    const form = document.getElementById("carrera-form");
    form.reset();
    delete form.dataset.editingId;
    
    const submitBtn = form.querySelector("button[type='submit']");
    submitBtn.innerHTML = '<i class="fas fa-save"></i> Guardar Carrera';
    
    document.getElementById("cancel-edit-carrera").style.display = 'none';
    
    // Quitar resaltado
    const list = document.getElementById("carreras-list");
    list?.querySelectorAll('.editing').forEach(el => {
        el.classList.remove('editing');
    });
}

function cancelEditCuatrimestre() {
    const form = document.getElementById("cuatrimestre-form");
    form.reset();
    delete form.dataset.editingId;
    
    const submitBtn = form.querySelector("button[type='submit']");
    submitBtn.innerHTML = '<i class="fas fa-save"></i> Guardar Cuatrimestre';
    
    document.getElementById("cancel-edit-cuatrimestre").style.display = 'none';
    
    // Quitar resaltado
    const list = document.getElementById("cuatrimestres-list");
    list?.querySelectorAll('.editing').forEach(el => {
        el.classList.remove('editing');
    });
}

function cancelEditTema() {
    const form = document.getElementById("tema-form");
    form.reset();
    delete form.dataset.editingId;
    
    const submitBtn = form.querySelector("button[type='submit']");
    submitBtn.innerHTML = '<i class="fas fa-save"></i> Registrar Tema';
    
    document.getElementById("cancel-edit-tema").style.display = 'none';
    
    // Quitar resaltado
    const list = document.getElementById("temas-list");
    list?.querySelectorAll('.editing').forEach(el => {
        el.classList.remove('editing');
    });
}

// ================== HANDLERS DE FORMULARIOS ===================
function setupHandlers() {
    // Carrera
    document.getElementById("carrera-form").addEventListener("submit", function(e) {
        e.preventDefault();
        const form = e.target;
        const nombre = document.getElementById("carrera-nombre").value.trim();
        
        if (!nombre) {
            showMessage("Nombre de carrera requerido", "error");
            return;
        }
        
        const isEditing = form.dataset.editingId;
        const url = isEditing ? `/api/carreras/${form.dataset.editingId}` : "/api/carreras";
        const method = isEditing ? "PUT" : "POST";
        
        fetch(url, {
            method,
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ nombre })
        })
        .then(res => {
            if (!res.ok) throw new Error(res.statusText);
            return res.json();
        })
        .then(() => {
            showMessage(isEditing ? "Carrera actualizada correctamente" : "Carrera creada correctamente");
            loadCarreras();
            form.reset();
            
            if (isEditing) {
                delete form.dataset.editingId;
                const submitBtn = form.querySelector("button[type='submit']");
                submitBtn.innerHTML = '<i class="fas fa-save"></i> Guardar Carrera';
                document.getElementById("cancel-edit-carrera").style.display = 'none';
            }
        })
        .catch(handleApiError);
    });

    // Cuatrimestre
    document.getElementById("cuatrimestre-form").addEventListener("submit", function(e) {
        e.preventDefault();
        const form = e.target;
        const numero = document.getElementById("cuatrimestre-numero").value;
        const id_carrera = document.getElementById("cuatrimestre-carrera").value;
        
        if (!numero || !id_carrera) {
            showMessage("Todos los campos son requeridos", "error");
            return;
        }
        
        const isEditing = form.dataset.editingId;
        const url = isEditing ? `/api/cuatrimestres/${form.dataset.editingId}` : "/api/cuatrimestres";
        const method = isEditing ? "PUT" : "POST";
        
        fetch(url, {
            method,
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ 
                numero: parseInt(numero), 
                id_carrera: parseInt(id_carrera) 
            })
        })
        .then(res => {
            if (!res.ok) throw new Error(res.statusText);
            return res.json();
        })
        .then(() => {
            showMessage(isEditing ? "Cuatrimestre actualizado correctamente" : "Cuatrimestre creado correctamente");
            loadCuatrimestres(id_carrera);
            form.reset();
            
            if (isEditing) {
                delete form.dataset.editingId;
                const submitBtn = form.querySelector("button[type='submit']");
                submitBtn.innerHTML = '<i class="fas fa-save"></i> Guardar Cuatrimestre';
                document.getElementById("cancel-edit-cuatrimestre").style.display = 'none';
            }
        })
        .catch(handleApiError);
    });

    // Tema
    document.getElementById("tema-form").addEventListener("submit", function(e) {
        e.preventDefault();
        const form = e.target;
        const nombre = document.getElementById("tema-nombre").value.trim();
        const descripcion = document.getElementById("tema-descripcion").value.trim();
        const materia = document.getElementById("tema-materia").value.trim();
        const url = document.getElementById("tema-url").value.trim();
        const id_carrera = document.getElementById("tema-carrera").value;
        const id_cuatri = document.getElementById("tema-cuatrimestre").value;
        const id_par = document.getElementById("tema-parcial").value;
        
        if (!nombre || !descripcion || !materia || !url || !id_carrera || !id_cuatri || !id_par) {
            showMessage("Todos los campos son requeridos", "error");
            return;
        }
        
        // Validar URL
        try {
            new URL(url);
        } catch (e) {
            showMessage("Por favor ingrese una URL válida", "error");
            return;
        }
        
        const isEditing = form.dataset.editingId;
        const urlApi = isEditing ? `/api/temas/${form.dataset.editingId}` : "/api/temas";
        const method = isEditing ? "PUT" : "POST";
        
        fetch(urlApi, {
            method,
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                nombre,
                descripcion,
                materia,
                url,
                id_par: parseInt(id_par),
                id_cuatri: parseInt(id_cuatri)
            })
        })
        .then(res => {
            if (!res.ok) throw new Error(res.statusText);
            return res.json();
        })
        .then(() => {
            showMessage(isEditing ? "Tema actualizado correctamente" : "Tema registrado exitosamente");
            loadTemas();
            form.reset();
            
            if (isEditing) {
                delete form.dataset.editingId;
                const submitBtn = form.querySelector("button[type='submit']");
                submitBtn.innerHTML = '<i class="fas fa-save"></i> Registrar Tema';
                document.getElementById("cancel-edit-tema").style.display = 'none';
            }
        })
        .catch(handleApiError);
    });

    // Filtro
    document.getElementById("filter-btn").addEventListener("click", () => {
        const carreraId = document.getElementById("filter-carrera").value;
        loadTemas(carreraId || null);
    });
}

// ================== FUNCIONES DELETE ===================
async function deleteCarrera(id) {
  const item = document.querySelector(`#carreras-list [data-id="${id}"]`)?.closest('.list-item');
  if (item) item.classList.add('deleting');
  
  if (!confirm(`¿Eliminar esta carrera y TODOS sus datos asociados?\n\nEsta acción eliminará:\n- Todos los cuatrimestres de esta carrera\n- Todos los temas relacionados\n\nEsta acción no se puede deshacer.`)) {
    if (item) item.classList.remove('deleting');
    return;
  }

  try {
    const response = await fetch(`/api/carreras/${id}`, { 
      method: "DELETE",
      headers: {
        'Content-Type': 'application/json'
      }
    });
    
    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.error || 'Error al eliminar carrera');
    }
    
    const data = await response.json();
    showMessage(data.message || "Carrera eliminada correctamente");
    loadCarreras();
    loadTemas();
    
  } catch (error) {
    console.error("Error al eliminar carrera:", error);
    showMessage(error.message || "Error al eliminar carrera", "error");
  } finally {
    if (item) item.classList.remove('deleting');
  }
}

async function deleteCuatrimestre(id) {
  const item = document.querySelector(`#cuatrimestres-list [data-id="${id}"]`)?.closest('.list-item');
  if (item) item.classList.add('deleting');
  
  if (!confirm(`¿Eliminar este cuatrimestre y TODOS sus temas asociados?\n\nEsta acción no se puede deshacer.`)) {
    if (item) item.classList.remove('deleting');
    return;
  }

  try {
    const response = await fetch(`/api/cuatrimestres/${id}`, { 
      method: "DELETE",
      headers: {
        'Content-Type': 'application/json'
      }
    });
    
    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.error || 'Error al eliminar cuatrimestre');
    }
    
    const data = await response.json();
    showMessage(data.message || "Cuatrimestre eliminado correctamente");
    
    const carreraId = document.getElementById('cuatrimestre-carrera').value;
    if (carreraId) loadCuatrimestres(carreraId);
    loadTemas();
    
  } catch (error) {
    console.error("Error al eliminar cuatrimestre:", error);
    showMessage(error.message || "Error al eliminar cuatrimestre", "error");
  } finally {
    if (item) item.classList.remove('deleting');
  }
}

async function deleteTema(id) {
  const item = document.querySelector(`#temas-list [data-id="${id}"]`)?.closest('.tema-item');
  if (item) item.classList.add('deleting');
  
  const temaNombre = item?.querySelector('h4')?.textContent || 'este tema';
  const temaMateria = item?.querySelector('.materia')?.textContent || '';
  
  if (!confirm(`¿Eliminar este tema?\n\nTítulo: ${temaNombre}\nMateria: ${temaMateria}\n\nEsta acción no se puede deshacer.`)) {
    if (item) item.classList.remove('deleting');
    return;
  }

  try {
    const response = await fetch(`/api/temas/${id}`, { 
      method: "DELETE",
      headers: {
        'Content-Type': 'application/json'
        // Eliminamos la línea de Authorization
      }
    });
    
    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.error || 'Error al eliminar tema');
    }
    
    showMessage("Tema eliminado correctamente");
    loadTemas();
    
  } catch (error) {
    console.error("Error al eliminar tema:", error);
    showMessage(`Error: ${error.message}`, "error");
  } finally {
    if (item) item.classList.remove('deleting');
  }
}