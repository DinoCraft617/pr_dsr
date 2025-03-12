require("dotenv").config();

const express = require("express");
const cors = require("cors");
const mysql = require("mysql2/promise");
const path = require("path");
const bcrypt = require("bcrypt");
const session = require("express-session");
const { body, validationResult } = require("express-validator");
const helmet = require("helmet");
const jwt = require("jsonwebtoken");
const nodemailer = require("nodemailer");
const speakeasy = require("speakeasy");
const qrcode = require("qrcode");

const app = express();

// Configuración de middlewares
app.use(express.json());
app.use(cors());

// Configuración de Helmet (seguridad)
app.use(
    helmet({
        contentSecurityPolicy: {
            directives: {
                ...helmet.contentSecurityPolicy.getDefaultDirectives(),
                "script-src": ["'self'"], // Solo permite scripts desde el mismo origen
                "script-src-attr": ["'none'"], // Bloquea atributos de eventos en línea
            },
        },
    })
);

app.use(express.urlencoded({ extended: true }));

// Configuración de sesiones
app.use(session({
    secret: "tu_secreto",
    resave: false,
    saveUninitialized: true,
    cookie: { secure: false, httpOnly: true, sameSite: "strict" } // Set secure to false para desarrollo
}));

// Configuración de la conexión a la base de datos
let pool;

try {
    pool = mysql.createPool({
        host: "localhost",
        user: "root",
        password: "",
        database: "pr_dsr",
        waitForConnections: true,
        connectionLimit: 10,
        queueLimit: 0
    });

    console.log("✅ Conectado a la base de datos");
} catch (error) {
    console.error("❌ Error al conectar con MySQL:", error);
}

// Configuración de Nodemailer 
const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
        user: "dinocraft617@gmail.com", // Usar variable de entorno
        pass: "avvd ghwt qucl rpfz", // Usar variable de entorno
    },
});

// Función para enviar el código de verificación por correo
function sendVerificationCode(email, code) {
    const mailOptions = {
        from: "dinocraft617@gmail.com", // Usar variable de entorno
        to: email,
        subject: "Código de Verificación",
        text: `Tu código de verificación es: ${code}`,
    };

    transporter.sendMail(mailOptions, (error, info) => {
        if (error) {
            console.error("Error al enviar el correo:", error);
        } else {
            console.log("Correo enviado:", info.response);
        }
    });
}

// Generar un código de 6 dígitos
function generateVerificationCode() {
    return Math.floor(100000 + Math.random() * 900000).toString();
}

// Servir archivos estáticos desde la carpeta CSS
app.use("/CSS", express.static(path.join(__dirname, "CSS")));

// Servir archivos estáticos desde la carpeta JS
app.use("/JS", express.static(path.join(__dirname, "JS")));

// Servir archivos estáticos desde la carpeta HTML
app.use(express.static(path.join(__dirname, "HTML")));

// Ruta para la raíz
app.get("/", (req, res) => {
    res.sendFile(path.join(__dirname, "HTML", "index.html"));
});

// Ruta para registrar usuario
app.post("/registerUser", [
    body("username").trim().escape(),
    body("email").isEmail().normalizeEmail(),
    body("password").isLength({ min: 8 }),
    body("confirmPassword").custom((value, { req }) => {
        if (value !== req.body.password) {
            throw new Error("Las contraseñas no coinciden");
        }
        return true;
    })
], async (req, res) => {
    if (!pool) return res.status(500).json({ error: "Error en la conexión a la base de datos" });

    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
    }

    const { username, email, password } = req.body;

    try {
        // Verificar si el usuario o el correo ya existen
        const [rows] = await pool.query("SELECT * FROM usuarios WHERE nombre = ? OR correo = ?", [username, email]);

        if (rows.length > 0) {
            return res.status(409).json({ error: "El nombre de usuario o correo ya están en uso" });
        }

        // Encriptar la contraseña
        const saltRounds = 10;
        const hashedPassword = await bcrypt.hash(password, saltRounds);

        // Insertar el nuevo usuario en la base de datos
        await pool.query("INSERT INTO usuarios (nombre, correo, contraseña, rol) VALUES (?, ?, ?, 'User')", [username, email, hashedPassword]);

        res.json({ success: true, message: "Usuario registrado correctamente" });
    } catch (error) {
        console.error("Error al registrar el usuario:", error);
        res.status(500).json({ error: "Error interno del servidor" });
    }
});

// Ruta para iniciar sesión
app.post("/loginUser", async (req, res) => {
    if (!pool) return res.status(500).json({ error: "Error en la conexión a la base de datos" });

    const { email, password } = req.body;

    try {
        // Buscar el usuario por correo
        const [rows] = await pool.query("SELECT * FROM usuarios WHERE correo = ?", [email]);

        if (rows.length === 0) {
            return res.status(401).json({ error: "Correo electrónico o contraseña incorrectos" });
        }

        const user = rows[0];

        // Comparar la contraseña proporcionada con el hash almacenado
        const passwordMatch = await bcrypt.compare(password, user.contraseña);

        if (!passwordMatch) {
            return res.status(401).json({ error: "Correo electrónico o contraseña incorrectos" });
        }

        // Generar un token JWT que incluya información sobre el MFA
        const token = jwt.sign({ userId: user.id, email: user.correo, mfaEnabled: user.mfa_enabled }, "tu_secreto_jwt", { expiresIn: "1h" });

        // Enviar un código de verificación por correo
        const code = generateVerificationCode();
        sendVerificationCode(email, code);

        // Guardar el código en la sesión 
        req.session.verificationCode = code;
        req.session.email = email;

        res.json({ success: true, message: "Código de verificación enviado", token });
    } catch (error) {
        console.error("Error al iniciar sesión:", error);
        res.status(500).json({ error: "Error interno del servidor" });
    }
});

// Ruta para verificar el código de verificación
app.post("/verifyCode", (req, res) => {
    const { code } = req.body;

    if (code === req.session.verificationCode) {
        // Código correcto, autenticación exitosa
        res.json({ success: true, message: "Autenticación completada" });
    } else {
        res.status(401).json({ error: "Código de verificación incorrecto" });
    }
});

// Ruta para generar un secreto y un código QR (Google Authenticator)
app.get("/generateSecret", (req, res) => {
    const secret = speakeasy.generateSecret({ length: 20 });

    // Generar un código QR
    qrcode.toDataURL(secret.otpauth_url, (err, data_url) => {
        if (err) {
            return res.status(500).json({ error: "Error al generar el código QR" });
        }

        res.json({ secret: secret.base32, qrCodeUrl: data_url });
    });
});

// Ruta para verificar el código TOTP (Google Authenticator)
app.post("/verifyTOTP", (req, res) => {
    const { secret, token } = req.body;

    const verified = speakeasy.totp.verify({
        secret: secret,
        encoding: "base32",
        token: token,
        window: 1, // Permite un margen de error de 1 código anterior/siguiente
    });

    if (verified) {
        res.json({ success: true, message: "Autenticación completada" });
    } else {
        res.status(401).json({ error: "Código de verificación incorrecto" });
    }
});

// Ruta para cambiar la contraseña
app.post("/changePassword", async (req, res) => {
    const { email, oldPassword, newPassword } = req.body;

    if (!pool) return res.status(500).json({ error: "Error en la conexión a la base de datos" });

    try {
        // Buscar al usuario por correo
        const [rows] = await pool.query("SELECT * FROM usuarios WHERE correo = ?", [email]);

        if (rows.length === 0) {
            return res.status(404).json({ error: "Usuario no encontrado" });
        }

        const user = rows[0];

        // Verificar la contraseña actual
        const passwordMatch = await bcrypt.compare(oldPassword, user.contraseña);

        if (!passwordMatch) {
            return res.status(401).json({ error: "Contraseña actual incorrecta" });
        }

        // Encriptar la nueva contraseña
        const saltRounds = 10;
        const hashedPassword = await bcrypt.hash(newPassword, saltRounds);

        // Actualizar la contraseña en la base de datos
        await pool.query("UPDATE usuarios SET contraseña = ? WHERE correo = ?", [hashedPassword, email]);

        res.json({ success: true, message: "Contraseña actualizada correctamente" });
    } catch (error) {
        console.error("Error al cambiar la contraseña:", error);
        res.status(500).json({ error: "Error interno del servidor" });
    }
});

// Ruta para activar/desactivar MFA
app.post("/toggleMFA", async (req, res) => {
    const { email, mfaEnabled } = req.body;

    if (!pool) return res.status(500).json({ error: "Error en la conexión a la base de datos" });

    try {
        // Actualizar el estado de MFA en la base de datos
        await pool.query("UPDATE usuarios SET mfa_enabled = ? WHERE correo = ?", [mfaEnabled, email]);

        res.json({ success: true, message: `MFA ${mfaEnabled ? "activado" : "desactivado"} correctamente` });
    } catch (error) {
        console.error("Error al cambiar el estado de MFA:", error);
        res.status(500).json({ error: "Error interno del servidor" });
    }
});

// Ruta para modificar información personal
app.post("/updateProfile", async (req, res) => {
    const { email, nombre } = req.body;

    if (!pool) return res.status(500).json({ error: "Error en la conexión a la base de datos" });

    try {
        // Actualizar el nombre en la base de datos
        await pool.query("UPDATE usuarios SET nombre = ? WHERE correo = ?", [nombre, email]);

        res.json({ success: true, message: "Nombre actualizado correctamente" });
    } catch (error) {
        console.error("Error al actualizar el nombre:", error);
        res.status(500).json({ error: "Error interno del servidor" });
    }
});

// Ruta para generar un código de verificación
app.post("/generateVerificationCode", (req, res) => {
    const code = generateVerificationCode();
    const email = req.session.email; // Asume que el correo está en la sesión

    if (!email) {
        return res.status(400).json({ error: "Correo no encontrado en la sesión" });
    }

    // Guardar el código en la sesión
    req.session.verificationCode = code;

    // Enviar el código por correo
    sendVerificationCode(email, code);

    res.json({ success: true, message: "Código de verificación generado y enviado" });
});

// Ruta para guardar los cambios en la configuración
app.post("/saveSettings", async (req, res) => {
    const { oldPassword, newPassword, mfaEnabled, nombre, code } = req.body;

    if (!pool) return res.status(500).json({ error: "Error en la conexión a la base de datos" });

    try {
        // Verificar el código de verificación
        if (code !== req.session.verificationCode) {
            return res.status(401).json({ error: "Código de verificación incorrecto" });
        }

        // Buscar al usuario por correo
        const [rows] = await pool.query("SELECT * FROM usuarios WHERE correo = ?", [req.session.email]);

        if (rows.length === 0) {
            return res.status(404).json({ error: "Usuario no encontrado" });
        }

        const user = rows[0];

        // Verificar la contraseña actual si se está cambiando la contraseña
        if (oldPassword && newPassword) {
            const passwordMatch = await bcrypt.compare(oldPassword, user.contraseña);

            if (!passwordMatch) {
                return res.status(401).json({ error: "Contraseña actual incorrecta" });
            }

            // Encriptar la nueva contraseña
            const saltRounds = 10;
            const hashedPassword = await bcrypt.hash(newPassword, saltRounds);

            // Actualizar la contraseña en la base de datos
            await pool.query("UPDATE usuarios SET contraseña = ? WHERE correo = ?", [hashedPassword, req.session.email]);
        }

        // Actualizar el estado de MFA si se está cambiando
        if (mfaEnabled !== undefined) {
            await pool.query("UPDATE usuarios SET mfa_enabled = ? WHERE correo = ?", [mfaEnabled, req.session.email]);
        }

        // Actualizar el nombre si se está cambiando
        if (nombre) {
            await pool.query("UPDATE usuarios SET nombre = ? WHERE correo = ?", [nombre, req.session.email]);
        }

        res.json({ success: true, message: "Cambios guardados correctamente" });
    } catch (error) {
        console.error("Error al guardar los cambios:", error);
        res.status(500).json({ error: "Error interno del servidor" });
    }
});

// Iniciar servidor en puerto 3000
app.listen(3000, () => {
    console.log("🚀 Servidor corriendo en http://localhost:3000");
})