// import nodemailer from 'nodemailer';
// import dotenv from 'dotenv';
// dotenv.config();

// const transporter = nodemailer.createTransport({
//     service: 'gmail',
//     auth: {
//     user: process.env.SMTP_USER,
//     pass: process.env.SMTP_PASS,
//     },
// });

// const sendMail = async (to, subject, html) =>{
//     try {
//         const info = await transporter.sendMail({
//             from:`"Ferretería H2O"<${process.env.SMTP_USER}>`,
//             to,
//             subject,
//             html
//         });
//         console.log("✅ Email enviado: ", info.messageId);
//     } catch (error) {
//         console.error('❌ Error al enviar el email: ', error); 
//         throw error;
//     }
// }


// export {
//     sendMail
// }
import dotenv from 'dotenv';
import { BrevoClient } from '@getbrevo/brevo';

dotenv.config();

// Inicializar cliente de Brevo
const brevo = new BrevoClient({
    apiKey: process.env.BREVO_API_KEY
});

// Función para enviar correos
const sendMail = async (to, subject, html, text = '', attachments = []) => {
    try {

        const emailData = {
            sender: {
                name: process.env.BREVO_NOMBRE || 'Ferretería H2O',
                email: process.env.BREVO_EMAIL
            },

            to: [
                {
                    email: to
                }
            ],

            subject: subject,

            htmlContent: html
        };

        // Texto alternativo
        if (text) {
            emailData.textContent = text;
        }

        // Adjuntos
        if (attachments.length > 0) {
            emailData.attachment = attachments;
        }

        // Enviar correo
        const response = await brevo.transactionalEmails.sendTransacEmail(emailData);

        console.log('✅ Correo enviado mediante Brevo');
        console.log('Message ID:', response.messageId);

        return response;

    } catch (error) {

        console.error('❌ Error al enviar correo mediante Brevo:');

        console.error('Mensaje:', error.message);

        if (error.body) {
            console.error('Detalles:', error.body);
        }

        throw error;
    }
};

export {
    sendMail
};