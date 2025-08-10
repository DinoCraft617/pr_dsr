// Variable global para controlar el estado de registro
let isRegistering = false;

document.addEventListener('DOMContentLoaded', function() {
    // Manejo del modal de privacidad
    const privacyModal = document.getElementById('privacyModal');
    const showPrivacyLink = document.getElementById('showPrivacy');
    const closeModal = document.querySelector('.close-modal');
    const acceptPrivacyBtn = document.getElementById('acceptPrivacyBtn');
    
    if (showPrivacyLink) {
        showPrivacyLink.addEventListener('click', function(e) {
            e.preventDefault();
            privacyModal.style.display = 'block';
        });
    }
    
    if (closeModal) {
        closeModal.addEventListener('click', function() {
            privacyModal.style.display = 'none';
        });
    }
    
    if (acceptPrivacyBtn) {
        acceptPrivacyBtn.addEventListener('click', function() {
            document.getElementById('acceptPrivacy').checked = true;
            privacyModal.style.display = 'none';
        });
    }
    
    // Event listener para el botón de registro
    const registerButton = document.getElementById("registerButton");
    if (registerButton) {
        registerButton.addEventListener("click", (e) => {
            e.preventDefault();
            if (!isRegistering) {
                register();
            }
        });
    }
});

async function register() {
    if (isRegistering) return;
    isRegistering = true;

    try {
        const acceptPrivacy = document.getElementById('acceptPrivacy').checked;
        if (!acceptPrivacy) {
            showError("Debes aceptar el Aviso de Privacidad para continuar");
            return;
        }

        const username = document.getElementById("username").value.trim();
        const email = document.getElementById("email").value.trim().toLowerCase();
        const password = document.getElementById("password").value;
        const confirmPassword = document.getElementById("confirmPassword").value;

        // Validaciones
        if (!username || !email || !password || !confirmPassword) {
            showError("Por favor complete todos los campos");
            return;
        }

        if (password !== confirmPassword) {
            showError("Las contraseñas no coinciden");
            return;
        }

        if (password.length < 8) {
            showError("La contraseña debe tener al menos 8 caracteres");
            return;
        }

        const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*[^A-Za-z0-9])[A-Za-z\d\W]{8,}$/;
        if (!passwordRegex.test(password)) {
            showError("La contraseña debe contener al menos una mayúscula, una minúscula y un carácter especial.");
            return;
        }

        // Deshabilita el botón
        const registerButton = document.getElementById("registerButton");
        registerButton.disabled = true;
        registerButton.textContent = "Registrando...";

        const response = await fetch("https://localhost:3000/register", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "Accept": "application/json"
            },
            body: JSON.stringify({ username, email, password, confirmPassword })
        });

        if (!response.ok) {
            const errorData = await response.json().catch(() => null);
            const errorMessage = errorData?.error || `Error HTTP: ${response.status}`;
            throw new Error(errorMessage);
        }

        const data = await response.json();

        if (data.success && data.tempToken) {
            localStorage.setItem("tempToken", data.tempToken);
            window.location.href = "verify.html";
        } else {
            throw new Error(data.error || "Error en el registro");
        }
    } catch (error) {
        console.error("Error completo:", error);
        showError(`Error al registrar: ${error.message}`);
    } finally {
        isRegistering = false;
        const registerButton = document.getElementById("registerButton");
        if (registerButton) {
            registerButton.disabled = false;
            registerButton.textContent = "Crear cuenta";
        }
    }
}

function showError(message) {
    let errorElement = document.getElementById("errorMessage");

    if (!errorElement) {
        errorElement = document.createElement("p");
        errorElement.id = "errorMessage";
        errorElement.style.color = "red";
        errorElement.style.marginTop = "10px";
        document.getElementById("registerForm").appendChild(errorElement);
    }

    errorElement.textContent = message;
    errorElement.style.display = "block";

    setTimeout(() => {
        errorElement.style.display = "none";
    }, 5000);
}