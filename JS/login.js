document.addEventListener('DOMContentLoaded', () => {
    // Elementos del DOM
    const loginForm = document.getElementById('loginForm');
    const emailInput = document.getElementById('email');
    const passwordInput = document.getElementById('password');
    const errorElement = document.getElementById('mensajeError');
    const forgotPasswordLink = document.getElementById('forgotPasswordLink');
    const recoveryModal = document.getElementById('passwordRecoveryModal');
    const recoveryForm = document.getElementById('recoveryForm');
    const resetPasswordForm = document.getElementById('resetPasswordWithCodeForm');
    
    // Variables de estado
    let currentResetToken = '';

    // Mostrar mensaje de error
    const showError = (message, duration = 5000) => {
        if (!errorElement) {
            alert(`Error: ${message}`);
            return;
        }
        
        errorElement.textContent = message;
        errorElement.style.display = 'block';
        errorElement.style.color = '#ff4444';
        errorElement.style.backgroundColor = '#ffebee';
        errorElement.style.padding = '10px';
        errorElement.style.borderRadius = '4px';
        errorElement.style.margin = '10px 0';
        
        if (duration > 0) {
            setTimeout(() => {
                errorElement.style.display = 'none';
            }, duration);
        }
    };

    // Mostrar mensaje en modal
    const showModalMessage = (element, message, isSuccess = true) => {
        if (!element) return;
        
        element.textContent = message;
        element.className = isSuccess ? 'message success' : 'message error';
        element.style.display = 'block';
    };

    // Manejar el login
    const handleLogin = async (event) => {
        event.preventDefault();
        
        const email = emailInput.value.trim();
        const password = passwordInput.value;

        if (!email || !password) {
            showError('Por favor ingrese ambos campos: email y contraseña');
            emailInput.focus();
            return;
        }

        const loginButton = loginForm.querySelector('button[type="submit"]');
        loginButton.disabled = true;
        loginButton.innerHTML = '<span class="loading-spinner"></span> Verificando...';

        try {
            const response = await fetch('https://localhost:3000/login', {
                method: 'POST',
                headers: { 
                    'Content-Type': 'application/json',
                    'Accept': 'application/json'
                },
                body: JSON.stringify({ 
                    email: email.toLowerCase(), 
                    password 
                })
            });

            const data = await response.json();

            if (!response.ok) {
                if (data.error === 'Credenciales inválidas') {
                    throw new Error('Email o contraseña incorrectos. Por favor verifique sus datos.');
                } else if (data.error === 'Contraseña incorrecta') {
                    throw new Error('La contraseña ingresada no es válida. ¿Olvidó su contraseña?');
                } else if (data.error === 'Cuenta inactiva. Contacte al administrador.') {
                    throw new Error('Su cuenta está inactiva. Por favor contacte al administrador para reactivarla.');
                } else {
                    throw new Error(data.error || 'Error en el servidor. Por favor intente más tarde.');
                }
            }

            localStorage.setItem('authToken', data.token);
            localStorage.setItem('user', JSON.stringify(data.user));
            
            loginButton.textContent = '¡Éxito! Redirigiendo...';
            setTimeout(() => {
                window.location.href = 'catalogo.html';
            }, 1000);

        } catch (error) {
            console.error('Error en login:', error);
            showError(error.message);
            
            if (error.message.includes('email')) {
                emailInput.focus();
            } else {
                passwordInput.value = '';
                passwordInput.focus();
            }
        } finally {
            loginButton.disabled = false;
            loginButton.textContent = 'Ingresar';
        }
    };

    // Manejar solicitud de recuperación
    const handleRecoveryRequest = async (event) => {
        event.preventDefault();
        const email = document.getElementById('recoveryEmail').value.trim();
        const messageElement = document.getElementById('recoveryMessage');
        
        if (!email || !email.includes('@')) {
            showModalMessage(messageElement, 'Ingrese un email válido', false);
            return;
        }

        const sendButton = document.getElementById('sendRecoveryButton');
        sendButton.disabled = true;
        sendButton.innerHTML = '<span class="loading-spinner"></span> Enviando...';

        try {
            const response = await fetch('https://localhost:3000/forgot-password', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email })
            });

            const data = await response.json();

            if (!response.ok) throw new Error(data.error || 'Error al enviar código');
            
            showModalMessage(messageElement, data.message || 'Código enviado al correo');
            
            // Guardar el token temporal y mostrar el siguiente paso
            currentResetToken = data.tempToken;
            document.getElementById('recoveryStep1').style.display = 'none';
            document.getElementById('recoveryStep2').style.display = 'block';
            
        } catch (error) {
            showModalMessage(messageElement, error.message, false);
        } finally {
            sendButton.disabled = false;
            sendButton.textContent = 'Enviar código';
        }
    };

    // Manejar cambio de contraseña con código
    const handlePasswordReset = async (event) => {
        event.preventDefault();
        const code = document.getElementById('resetCode').value;
        const newPassword = document.getElementById('newPassword').value;
        const confirmPassword = document.getElementById('confirmPassword').value;
        const messageElement = document.getElementById('passwordResetMessage');
        
        if (newPassword !== confirmPassword) {
            showModalMessage(messageElement, 'Las contraseñas no coinciden', false);
            return;
        }

        if (newPassword.length < 6) {
            showModalMessage(messageElement, 'La contraseña debe tener al menos 6 caracteres', false);
            return;
        }

        const resetButton = document.getElementById('resetPasswordButton');
        resetButton.disabled = true;
        resetButton.innerHTML = '<span class="loading-spinner"></span> Procesando...';

        try {
            const response = await fetch('https://localhost:3000/reset-password-with-code', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ 
                    code, 
                    tempToken: currentResetToken, 
                    newPassword 
                })
            });

            const data = await response.json();

            if (!response.ok) throw new Error(data.error || 'Error al cambiar contraseña');
            
            showModalMessage(messageElement, 'Contraseña cambiada exitosamente', true);
            
            // Cerrar modal después de 3 segundos
            setTimeout(() => {
                recoveryModal.style.display = 'none';
                // Resetear formularios
                recoveryForm.reset();
                resetPasswordForm.reset();
                // Volver al paso 1
                document.getElementById('recoveryStep1').style.display = 'block';
                document.getElementById('recoveryStep2').style.display = 'none';
            }, 3000);
            
        } catch (error) {
            console.error('Error en cambio de contraseña:', error);
            showModalMessage(messageElement, error.message, false);
        } finally {
            resetButton.disabled = false;
            resetButton.textContent = 'Cambiar contraseña';
        }
    };

    // Event Listeners
    if (loginForm) {
        loginForm.addEventListener('submit', handleLogin);
    }

    if (forgotPasswordLink) {
        forgotPasswordLink.addEventListener('click', (e) => {
            e.preventDefault();
            recoveryModal.style.display = 'block';
            // Resetear el modal al mostrarlo
            document.getElementById('recoveryStep1').style.display = 'block';
            document.getElementById('recoveryStep2').style.display = 'none';
            recoveryForm.reset();
            resetPasswordForm.reset();
        });
    }

    if (recoveryForm) {
        recoveryForm.addEventListener('submit', handleRecoveryRequest);
    }

    if (resetPasswordForm) {
        resetPasswordForm.addEventListener('submit', handlePasswordReset);
    }

    // Cerrar modales
    document.querySelectorAll('.close-modal').forEach(button => {
        button.addEventListener('click', () => {
            recoveryModal.style.display = 'none';
        });
    });

    // Cerrar modal al hacer clic fuera
    window.addEventListener('click', (event) => {
        if (event.target === recoveryModal) {
            recoveryModal.style.display = 'none';
        }
    });

    // Manejar tecla Enter en campo de contraseña
    passwordInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            handleLogin(e);
        }
    });

    // Estilos adicionales
    const style = document.createElement('style');
    style.textContent = `
        .loading-spinner {
            display: inline-block;
            width: 18px;
            height: 18px;
            border: 3px solid rgba(255, 255, 255, 0.3);
            border-radius: 50%;
            border-top-color: #fff;
            animation: spin 1s ease-in-out infinite;
            margin-right: 8px;
            vertical-align: middle;
        }
        
        @keyframes spin {
            to { transform: rotate(360deg); }
        }
        
        button[disabled] {
            opacity: 0.7;
            cursor: not-allowed;
        }
        
        .message {
            padding: 12px;
            margin: 15px 0;
            border-radius: 6px;
            display: none;
        }
        
        .message.success {
            background-color: #e8f8ef;
            color: #27ae60;
            border-left: 4px solid #2ecc71;
        }
        
        .message.error {
            background-color: #fdecea;
            color: #e74c3c;
            border-left: 4px solid #e74c3c;
        }
        
        .modal-content button {
            width: 100%;
            margin-top: 10px;
        }
        
        #recoveryStep2 {
            display: none;
        }
    `;
    document.head.appendChild(style);
});