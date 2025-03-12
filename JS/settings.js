// Cargar el estado del MFA al iniciar la página
window.addEventListener("load", async () => {
    try {
        const response = await fetch("http://localhost:3000/getUserSettings", {
            method: "GET",
            credentials: "include", // Incluye las cookies de sesión
        });

        const result = await response.json();

        if (result.success) {
            document.getElementById("mfaEnabled").checked = result.mfaEnabled;
            document.getElementById("nombre").value = result.nombre;
        } else {
            console.error("Error al cargar la configuración:", result.error);
        }
    } catch (error) {
        console.error("Error al cargar la configuración:", error);
    }
});

// Mostrar el modal para ingresar el código de verificación
function showVerificationModal() {
    const modal = document.getElementById("verificationModal");
    modal.style.display = "block";
}

// Ocultar el modal
function hideVerificationModal() {
    const modal = document.getElementById("verificationModal");
    modal.style.display = "none";
}

// Cerrar el modal al hacer clic en la "X"
document.querySelector(".close").addEventListener("click", hideVerificationModal);

// Enviar el código de verificación
document.getElementById("submitVerificationCode").addEventListener("click", async () => {
    const code = document.getElementById("verificationCode").value;

    if (!code) {
        alert("Debes ingresar el código de verificación.");
        return;
    }

    try {
        // Verificar el código y guardar los cambios
        const saveResponse = await fetch("http://localhost:3000/saveSettings", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                oldPassword: document.getElementById("oldPassword").value,
                newPassword: document.getElementById("newPassword").value,
                mfaEnabled: document.getElementById("mfaEnabled").checked,
                nombre: document.getElementById("nombre").value,
                code,
            }),
            credentials: "include", // Incluye las cookies de sesión
        });

        const saveResult = await saveResponse.json();

        if (saveResult.success) {
            alert("Cambios guardados correctamente.");
            hideVerificationModal();
        } else {
            alert("Error: " + saveResult.error);
        }
    } catch (error) {
        console.error("Error al guardar los cambios:", error);
        alert("Hubo un problema al guardar los cambios.");
    }
});

// Guardar los cambios al hacer clic en el botón
document.getElementById("saveSettingsButton").addEventListener("click", async () => {
    try {
        // Enviar una solicitud para generar un código de verificación
        const response = await fetch("http://localhost:3000/generateVerificationCode", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            credentials: "include", // Incluye las cookies de sesión
        });

        const result = await response.json();

        if (result.success) {
            // Mostrar el modal para ingresar el código de verificación
            showVerificationModal();
        } else {
            alert("Error al generar el código de verificación.");
        }
    } catch (error) {
        console.error("Error al guardar los cambios:", error);
        alert("Hubo un problema al guardar los cambios.");
    }
});