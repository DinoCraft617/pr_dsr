document.getElementById("registroLibroForm").addEventListener("submit", async (event) => {
    event.preventDefault();

    const formData = new FormData();
    formData.append("nombre", document.getElementById("nombre").value);
    formData.append("autor", document.getElementById("autor").value);
    formData.append("genero", document.getElementById("genero").value);
    formData.append("descripcion", document.getElementById("descripcion").value);
    formData.append("estado", document.getElementById("estado").value);
    formData.append("imagen", document.getElementById("imagen").files[0]);

    try {
        const response = await fetch("/registrarLibro", {
            method: "POST",
            body: formData,
        });

        const result = await response.json();

        if (response.ok) {
            document.getElementById("mensaje").textContent = "Libro registrado correctamente";
            document.getElementById("mensaje").style.color = "green";
        } else {
            document.getElementById("mensaje").textContent = result.error || "Error al registrar el libro";
            document.getElementById("mensaje").style.color = "red";
        }
    } catch (error) {
        console.error("Error:", error);
        document.getElementById("mensaje").textContent = "Error de conexión con el servidor";
        document.getElementById("mensaje").style.color = "red";
    }
});