const toggleButton = document.getElementById('toggleCarrusel');
const carruselContainer = document.getElementById('carruselContainer');
const carrusel = document.querySelector('.carrusel');
const prevBtn = document.querySelector('.prev-btn');
const nextBtn = document.querySelector('.next-btn');
let currentIndex = 0;

// Mostrar/ocultar el carrusel
toggleButton.addEventListener('click', () => {
    if (carruselContainer.style.display === 'none' || carruselContainer.style.display === '') {
        carruselContainer.style.display = 'block';
        toggleButton.textContent = 'Ocultar Carrusel';
    } else {
        carruselContainer.style.display = 'none';
        toggleButton.textContent = 'Mostrar Carrusel';
    }
});

// Navegación del carrusel
prevBtn.addEventListener('click', () => {
    if (currentIndex > 0) {
        currentIndex--;
    } else {
        currentIndex = carrusel.children.length - 1;
    }
    updateCarrusel();
    resetInterval(); // Reinicia el intervalo al interactuar manualmente
});

nextBtn.addEventListener('click', () => {
    if (currentIndex < carrusel.children.length - 1) {
        currentIndex++;
    } else {
        currentIndex = 0;
    }
    updateCarrusel();
    resetInterval(); // Reinicia el intervalo al interactuar manualmente
});

// Actualizar la posición del carrusel
function updateCarrusel() {
    const offset = -currentIndex * 100;
    carrusel.style.transform = `translateX(${offset}%)`;
}

// Cambiar el color de fondo al hacer scroll
const scrollSection = document.getElementById('scrollSection');

window.onscroll = () => {
    const scrollPosition = window.scrollY;

    // Cambia el color de fondo cuando el scroll sea mayor a 100px
    if (scrollPosition > 100) {
        scrollSection.style.backgroundColor = '#6b5a46'; // Color más oscuro
        scrollSection.style.transition = 'background-color 0.5s ease';
    } else {
        scrollSection.style.backgroundColor = '#8b7355'; // Color original
    }
};

// Función para avanzar automáticamente el carrusel
let interval = setInterval(() => {
    if (currentIndex < carrusel.children.length - 1) {
        currentIndex++;
    } else {
        currentIndex = 0;
    }
    updateCarrusel();
}, 3000); // Cambia de imagen cada 3 segundos

// Reiniciar el intervalo cuando el usuario interactúa manualmente
function resetInterval() {
    clearInterval(interval); // Detiene el intervalo actual
    interval = setInterval(() => {
        if (currentIndex < carrusel.children.length - 1) {
            currentIndex++;
        } else {
            currentIndex = 0;
        }
        updateCarrusel();
    }, 3000); // Reinicia el intervalo
}

// Redirigir a settings.html
document.getElementById("settingsButton").addEventListener("click", () => {
    window.location.href = "settings.html"; // Redirige a settings.html
});