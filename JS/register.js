// Función de registro
async function register() {
    // Obtener valores de los inputs
    const username = document.getElementById("username").value;
    const email = document.getElementById("email").value;
    const password = document.getElementById("password").value;
    const confirmPassword = document.getElementById("confirmPassword").value;

    // Validar que las contraseñas coincidan
    if (password !== confirmPassword) {
        alert("Las contraseñas no coinciden");
        return;
    }

    try {
        // Enviar datos al backend
        const response = await fetch("http://localhost:3000/registerUser", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ username, email, password, confirmPassword })
        });

        const result = await response.json();

        // Verificar respuesta del servidor
        if (result.success) {
            alert("Cuenta creada con éxito. Ahora puedes iniciar sesión.");
            window.location.href = "/"; // Redirige a la raíz (index.html)
        } else {
            alert("Error al registrar el usuario: " + result.error);
        }
    } catch (error) {
        console.error("Error al registrar el usuario:", error);
        alert("Hubo un problema al crear la cuenta.");
    }
}

// Add event listener to the register button
document.getElementById("registerButton").addEventListener("click", register);