import { sendMail } from "../config/nodeMailer.js";

// Función auxiliar interna para generar la estructura HTML base de los correos
const generarPlantillaCorreo = (titulo, contenidoHtml) => `
    <div style="font-family: Arial, sans-serif; background-color: #f4f6f8; padding: 20px; color: #333333;">
        <div style="max-width: 600px; margin: 0 auto; background: #ffffff; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 10px rgba(0,0,0,0.05);">
            
            <!-- Encabezado -->
            <div style="background-color: #005596; padding: 25px; text-align: center; color: #ffffff;">
                <h1 style="margin: 0; font-size: 24px; font-weight: bold;">FERRETERÍA H2O ⚒️</h1>
                <p style="margin: 5px 0 0 0; font-size: 14px; color: #e0f2fe;">${titulo}</p>
            </div>

            <!-- Contenido Principal -->
            <div style="padding: 30px; line-height: 1.6;">
                ${contenidoHtml}
            </div>

            <!-- Pie de página -->
            <div style="background-color: #f8fafc; padding: 20px; text-align: center; font-size: 12px; color: #888888; border-top: 1px solid #eeeeee;">
                <p style="margin: 0;">Este es un mensaje automático generado por Ferretería H2O.</p>
                <p style="margin: 5px 0 0 0;">Quito, Ecuador</p>
            </div>

        </div>
    </div>
`;

export const sendMailToRegister = (userMail, token) => {
    const enlace = `${process.env.URL_FRONTEND}/confirmar/${token}`;
    
    const contenido = `
        <h2 style="color: #1f2937; margin-top: 0; font-size: 20px;">¡Bienvenido a nuestra plataforma!</h2>
        <p style="font-size: 14px; color: #555555;">
            Gracias por registrarte en <strong>Ferretería H2O</strong>. Para activar tu cuenta y comenzar a realizar tus compras en Quito, solo haz clic en el siguiente botón:
        </p>
        
        <div style="text-align: center; margin: 30px 0;">
            <a href="${enlace}" style="background-color: #005596; color: #ffffff; padding: 12px 25px; border-radius: 8px; text-decoration: none; font-weight: bold; display: inline-block; font-size: 14px;">
                Confirmar cuenta
            </a>
        </div>

        <p style="font-size: 13px; color: #777777;">
            Si el botón no funciona, también puedes copiar y pegar el siguiente enlace en tu navegador:<br>
            <a href="${enlace}" style="color: #005596; word-break: break-all;">${enlace}</a>
        </p>
    `;

    return sendMail(
        userMail,
        "Confirma tu cuenta - Ferretería H2O ⚒️",
        generarPlantillaCorreo("¡Te damos la bienvenida!", contenido)
    );
};

export const sendMailToRecoveryPassword = (userEmail, token) => {
    const enlace = `${process.env.URL_FRONTEND}/recuperarpassword/${token}`;

    const contenido = `
        <h2 style="color: #1f2937; margin-top: 0; font-size: 20px;">Restablecer contraseña</h2>
        <p style="font-size: 14px; color: #555555;">
            Has solicitado restablecer tu contraseña en <strong>Ferretería H2O</strong>. Haz clic en el siguiente botón para continuar con el proceso:
        </p>

        <div style="text-align: center; margin: 30px 0;">
            <a href="${enlace}" style="background-color: #005596; color: #ffffff; padding: 12px 25px; border-radius: 8px; text-decoration: none; font-weight: bold; display: inline-block; font-size: 14px;">
                Restablecer contraseña
            </a>
        </div>

        <p style="font-size: 13px; color: #777777;">
            Si no solicitaste este cambio, puedes ignorar este mensaje de forma segura.<br>
            O copia el siguiente enlace en tu navegador:<br>
            <a href="${enlace}" style="color: #005596; word-break: break-all;">${enlace}</a>
        </p>
    `;

    return sendMail(
        userEmail,
        "Recupera tu contraseña - Ferretería H2O ⚒️",
        generarPlantillaCorreo("Soporte de Cuenta", contenido)
    );
};

export const sendMailToRegisterEmployed = (userEmail, token, name, lastname, password) => {
    const enlace = `${process.env.URL_FRONTEND}/confirmar/${token}`;

    const contenido = `
        <h2 style="color: #1f2937; margin-top: 0; font-size: 20px;">Hola, ${name} ${lastname}</h2>
        <p style="font-size: 14px; color: #555555;">
            Has sido registrado como miembro del equipo en el sistema administrativo de <strong>Ferretería H2O</strong>. A continuación, tus credenciales de acceso temporal:
        </p>

        <div style="background-color: #f8fafc; padding: 20px; border-radius: 8px; border: 1px solid #e2e8f0; margin: 20px 0;">
            <p style="margin: 0 0 10px 0; font-size: 14px; color: #333333;"><strong>Usuario / Email:</strong> ${userEmail}</p>
            <p style="margin: 0; font-size: 14px; color: #333333;"><strong>Contraseña Temporal:</strong> <span style="font-family: monospace; background: #e2e8f0; padding: 2px 6px; border-radius: 4px;">${password}</span></p>
        </div>

        <p style="font-size: 14px; color: #555555;">
            Para activar tu cuenta y comenzar a operar en la plataforma, por favor confirma tu correo electrónico haciendo clic en el siguiente botón:
        </p>

        <div style="text-align: center; margin: 30px 0;">
            <a href="${enlace}" style="background-color: #005596; color: #ffffff; padding: 12px 25px; border-radius: 8px; text-decoration: none; font-weight: bold; display: inline-block; font-size: 14px;">
                Confirmar y Activar Cuenta
            </a>
        </div>

        <p style="font-size: 13px; color: #718096; font-style: italic; background-color: #fffbeb; padding: 10px; border-left: 3px solid #d97706; border-radius: 4px;">
            ⚠️ Por seguridad, te recomendamos cambiar tu contraseña temporal una vez que hayas ingresado al sistema por primera vez.
        </p>
    `;

    return sendMail(
        userEmail,
        "Bienvenido al equipo - Ferretería H2O ⚒️",
        generarPlantillaCorreo("Panel de Administración", contenido)
    );
};