// import nodemailer from 'nodemailer';

// export const enviarFacturaCorreo = async (user, pdfBuffer, order = {}) => {
//     try {
//         const transporter = nodemailer.createTransport({
//             service: 'gmail',
//             auth: {
//                 user: process.env.SMTP_USER,
//                 pass: process.env.SMTP_PASS
//             }
//         });

//         const nombreCliente = user.name ? `${user.name} ${user.lastname || ''}`.trim() : 'Estimado cliente';
//         const numeroPedido = order.orderNumber || order._id ? String(order.orderNumber || order._id).slice(-6) : 'N/A';

//         const mailOptions = {
//             from: `"Ferretería H2O" <${process.env.SMTP_USER}>`,
//             to: user.email,
//             subject: `¡Compra exitosa! Comprobante de tu pedido #${numeroPedido}`,
//             // Texto alternativo por si el cliente de correo no soporta HTML
//             text: `Hola ${nombreCliente}, gracias por tu compra en Ferretería H2O. Adjuntamos la factura correspondiente a tu pedido #${numeroPedido}.`,
//             html: `
//                 <div style="font-family: Arial, sans-serif; background-color: #f4f6f8; padding: 20px; color: #333333;">
//                     <div style="max-width: 600px; margin: 0 auto; background: #ffffff; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 10px rgba(0,0,0,0.05);">
                        
//                         <!-- Encabezado -->
//                         <div style="background-color: #005596; padding: 25px; text-align: center; color: #ffffff;">
//                             <h1 style="margin: 0; font-size: 24px; font-weight: bold;">FERRETERÍA H2O</h1>
//                             <p style="margin: 5px 0 0 0; font-size: 14px; color: #e0f2fe;">¡Gracias por confiar en nosotros!</p>
//                         </div>

//                         <!-- Contenido -->
//                         <div style="padding: 30px; line-height: 1.6;">
//                             <p style="font-size: 16px; margin-top: 0;">Hola, <strong>${nombreCliente}</strong>:</p>
//                             <p style="font-size: 14px; color: #555555;">
//                                 Tu pago se ha procesado con éxito y tu pedido <strong>#${numeroPedido}</strong> ya se encuentra en proceso de preparación para su envío en <strong>Quito</strong>.
//                             </p>

//                             <div style="background-color: #f8fafc; border-left: 4px solid #005596; padding: 15px; margin: 20px 0; border-radius: 4px;">
//                                 <p style="margin: 0; font-size: 14px; color: #333333;">
//                                     📎 En este correo encontrarás adjunto el comprobante de venta en formato PDF con el detalle de tus productos.
//                                 </p>
//                             </div>

//                             <p style="font-size: 14px; color: #555555;">
//                                 Si tienes alguna duda sobre tu entrega o necesitas soporte adicional, puedes responder directamente a este mensaje.
//                             </p>
//                         </div>

//                         <!-- Pie de página -->
//                         <div style="background-color: #f8fafc; padding: 20px; text-align: center; font-size: 12px; color: #888888; border-top: 1px solid #eeeeee;">
//                             <p style="margin: 0;">Este es un mensaje automático generado por Ferretería H2O.</p>
//                             <p style="margin: 5px 0 0 0;">Quito, Ecuador</p>
//                         </div>

//                     </div>
//                 </div>
//             `,
//             attachments: [
//                 {
//                     filename: `Factura_H2O_${numeroPedido}.pdf`,
//                     content: pdfBuffer,
//                     contentType: 'application/pdf'
//                 }
//             ]
//         };

//         const info = await transporter.sendMail(mailOptions);
//         console.log("Correo enviado con éxito:", info.response);

//     } catch (error) {
//         console.error("Error real de nodemailer:", error);
//     }
// };

import { sendMail } from "../config/nodeMailer.js";

export const enviarFacturaCorreo = async (user, pdfBuffer, order = {}) => {
    try {

        const nombreCliente = user.name
            ? `${user.name} ${user.lastname || ''}`.trim()
            : 'Estimado cliente';

        const numeroPedido = order.orderNumber || order._id
            ? String(order.orderNumber || order._id).slice(-6)
            : 'N/A';

        const html = `
            <div style="font-family: Arial, sans-serif; background-color: #f4f6f8; padding: 20px; color: #333333;">
                
                <div style="max-width: 600px; margin: 0 auto; background: #ffffff; border-radius: 12px; overflow: hidden;">

                    <!-- Encabezado -->
                    <div style="background-color: #005596; padding: 25px; text-align: center; color: #ffffff;">
                        <h1 style="margin: 0; font-size: 24px;">
                            FERRETERÍA H2O
                        </h1>

                        <p style="margin: 5px 0 0 0; font-size: 14px;">
                            ¡Gracias por confiar en nosotros!
                        </p>
                    </div>

                    <!-- Contenido -->
                    <div style="padding: 30px; line-height: 1.6;">

                        <p style="font-size: 16px;">
                            Hola, <strong>${nombreCliente}</strong>:
                        </p>

                        <p style="font-size: 14px; color: #555555;">
                            Tu pago se ha procesado con éxito y tu pedido 
                            <strong>#${numeroPedido}</strong> ya se encuentra 
                            en proceso de preparación para su envío en Quito.
                        </p>

                        <div style="background-color: #f8fafc; border-left: 4px solid #005596; padding: 15px; margin: 20px 0; border-radius: 4px;">

                            <p style="margin: 0; font-size: 14px;">
                                📎 En este correo encontrarás adjunto el comprobante 
                                de venta en formato PDF con el detalle de tus productos.
                            </p>

                        </div>

                        <p style="font-size: 14px; color: #555555;">
                            Si tienes alguna duda sobre tu entrega o necesitas 
                            soporte adicional, puedes comunicarte con nosotros.
                        </p>

                    </div>

                    <!-- Pie de página -->
                    <div style="background-color: #f8fafc; padding: 20px; text-align: center; font-size: 12px; color: #888888; border-top: 1px solid #eeeeee;">

                        <p style="margin: 0;">
                            Este es un mensaje automático generado por Ferretería H2O.
                        </p>

                        <p style="margin: 5px 0 0 0;">
                            Quito, Ecuador
                        </p>

                    </div>

                </div>

            </div>
        `;

        const texto = `
Hola ${nombreCliente}.

Gracias por tu compra en Ferretería H2O.

Tu pedido #${numeroPedido} se encuentra en proceso de preparación.

Adjuntamos tu factura en formato PDF.

Quito, Ecuador.
        `;

        // Enviar correo mediante Brevo
        await sendMail(
            user.email,
            `¡Compra exitosa! Comprobante de tu pedido #${numeroPedido}`,
            html,
            texto,
            [
                {
                    name: `Factura_H2O_${numeroPedido}.pdf`,
                    content: pdfBuffer.toString('base64')
                }
            ]
        );

        // Adjuntar factura PDF
        // La función sendMail debe permitir recibir adjuntos
        console.log("Correo de factura enviado correctamente.");

    } catch (error) {

        console.error("Error al enviar la factura:", error);

    }
};