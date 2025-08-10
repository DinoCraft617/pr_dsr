document.addEventListener('DOMContentLoaded', () => {
    const verifyForm = document.getElementById('verifyForm');
    const verifyButton = document.getElementById('verifyButton');
    const codeInput = document.getElementById('code');
    const errorElement = document.getElementById('errorMessage');
    
    // Verificar token temporal
    const tempToken = localStorage.getItem('tempToken');
    if (!tempToken) {
        showError('Sesión expirada. Redirigiendo al registro...');
        setTimeout(() => window.location.href = 'register.html', 2000);
        return;
    }

    // Función para mostrar errores
    const showError = (message) => {
        if (!errorElement) {
            alert(message); // Fallback si no existe el elemento
            return;
        }
        errorElement.textContent = message;
        errorElement.style.display = 'block';
        setTimeout(() => errorElement.style.display = 'none', 5000);
    };

    // Función de verificación
    const verifyCode = async (e) => {
        e.preventDefault();
        const code = codeInput.value.trim();
        
        // Validación del código
        if (!/^\d{6}$/.test(code)) {
            showError('Por favor ingrese un código de 6 dígitos numéricos');
            codeInput.focus();
            return;
        }

        // Deshabilitar botón durante la verificación
        verifyButton.disabled = true;
        verifyButton.textContent = 'Verificando...';

        try {
            const response = await fetch('https://localhost:3000/verify-registration', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ code, tempToken })
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error || 'Error en la verificación');
            }

            // Éxito en verificación
            localStorage.removeItem('tempToken');
            
            // Guardar token y datos del usuario
            localStorage.setItem('authToken', data.token);
            localStorage.setItem('user', JSON.stringify(data.user));
            
            // Redirigir a login
            window.location.href = 'login.html';

        } catch (error) {
            console.error('Error en verificación:', error);
            
            if (error.message.includes('expirado') || error.message.includes('inválido')) {
                localStorage.removeItem('tempToken');
                showError('La sesión ha expirado. Serás redirigido...');
                setTimeout(() => window.location.href = 'register.html', 2000);
            } else {
                showError(error.message || 'Error al verificar el código. Intente nuevamente.');
            }
        } finally {
            // Restaurar botón
            verifyButton.disabled = false;
            verifyButton.textContent = 'Verificar';
        }
    };

    // Event listeners
    verifyForm.addEventListener('submit', verifyCode);
    verifyButton.addEventListener('click', verifyCode);
    
    // Validar solo números
    codeInput.addEventListener('input', (e) => {
        e.target.value = e.target.value.replace(/\D/g, '').slice(0, 6);
    });
});