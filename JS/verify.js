// Función para verificar el código
async function verify() {
    const code = document.getElementById("code").value;

    try {
        // Enviar el código al backend
        const response = await fetch("http://localhost:3000/verifyCode", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ code }),
        });

        const result = await response.json();

        // Verificar respuesta del servidor
        if (result.success) {
            alert("Autenticación completada.");
            window.location.href = "catalogo.html"; // Redirige al catálogo
        } else {
            alert("Error: " + result.error);
        }
    } catch (error) {
        console.error("Error al verificar el código:", error);
        alert("Hubo un problema al verificar el código.");
    }
}

// Add event listener to the verify button
document.getElementById("verifyButton").addEventListener("click", verify);