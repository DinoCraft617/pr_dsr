// Función de inicio de sesión
async function login() {
    // Obtener valores de los inputs
    const email = document.getElementById("email").value;
    const password = document.getElementById("password").value;

    // Validación básica del correo electrónico
    if (!email || !password) {
        alert("Por favor, complete todos los campos.");
        return;
    }

    try {
        // Enviar datos al backend
        const response = await fetch("http://localhost:3000/loginUser", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ email, password }),
        });

        const result = await response.json();

        // Verificar respuesta del servidor
        if (result.success) {
            alert("Código de verificación enviado. Revisa tu correo.");
            window.location.href = "verify.html"; // Redirige a la página de verificación
        } else {
            alert("Error al iniciar sesión: " + result.error);
        }
    } catch (error) {
        console.error("Error al iniciar sesión:", error);
        alert("Hubo un problema al iniciar sesión.");
    }
}

// Add event listener to the login button
document.getElementById("loginButton").addEventListener("click", login);