import PDFDocument from 'pdfkit';

export const generarFacturaPDF = (order, user) => {
    return new Promise((resolve, reject) => {
        const doc = new PDFDocument({
            margin: 40,
            size: 'A4'
        });

        const buffers = [];

        doc.on('data', buffers.push.bind(buffers));
        doc.on('end', () => resolve(Buffer.concat(buffers)));
        doc.on('error', reject);

        // ==========================================
        // DATOS DEL CLIENTE
        // ==========================================

        const nombreCliente = user?.name ||
            user?.nombre ||
            user?.email ||
            'Cliente Registrado';

        const apellidoCliente = user?.lastname ||
            user?.apellido ||
            '';

        const nombreCompleto = `${nombreCliente} ${apellidoCliente}`.trim();

        const numeroPedido = order.orderNumber ||
            order._id.toString().slice(-6);

        const fecha = new Date(order.createdAt).toLocaleString('es-EC');

        const direccion = order.shippingAddress;

        // ==========================================
        // ENCABEZADO DE LA FACTURA
        // ==========================================

        doc.fillColor('#005596')
            .font('Helvetica-Bold')
            .fontSize(22)
            .text('FERRETERÍA H2O', 40, 40);

        doc.fillColor('#646464')
            .font('Helvetica')
            .fontSize(10)
            .text('Comprobante de Venta Electrónico', 40, 68);

        // Información del pedido
        doc.fontSize(10)
            .text('N° de Pedido:', 390, 40, { continued: true })
            .font('Helvetica-Bold')
            .text(` ${numeroPedido}`);

        doc.font('Helvetica')
            .text(`Fecha: ${fecha}`, 390, 58, {
                width: 165
            });

        // Línea divisoria
        doc.moveTo(40, 90)
            .lineTo(555, 90)
            .strokeColor('#C8C8C8')
            .stroke();

        // ==========================================
        // DATOS DEL CLIENTE Y ENVÍO
        // ==========================================

        doc.fillColor('#000000')
            .font('Helvetica-Bold')
            .fontSize(11)
            .text('DATOS DEL CLIENTE Y ENVÍO', 40, 105);

        doc.font('Helvetica')
            .fontSize(10)
            .fillColor('#333333');

        let infoY = 125;

        doc.text(`Cliente: ${nombreCompleto}`, 40, infoY);
        infoY += 17;

        doc.text(`Email: ${user?.email || 'No disponible'}`, 40, infoY);
        infoY += 17;

        doc.text(`Teléfono: ${direccion?.phone || 'No registrado'}`, 40, infoY);
        infoY += 17;

        // Dirección estructurada
        const dirTexto = direccion
            ? `${direccion.mainStreet || ''} #${direccion.houseNumber || ''}${direccion.crossStreet ? ` y ${direccion.crossStreet}` : ''}`
            : 'No especificada';

        doc.text(`Dirección: ${dirTexto}`, 40, infoY, {
            width: 500
        });

        infoY += 17;

        if (direccion) {
            doc.text(
                `Sector: ${direccion.sector || 'No especificado'} - ${direccion.city || 'No especificada'}`,
                40,
                infoY
            );

            infoY += 17;

            if (direccion.reference) {
                doc.text(`Referencia: ${direccion.reference}`, 40, infoY, {
                    width: 500
                });

                infoY += 17;
            }
        }

        // ==========================================
        // TABLA DE PRODUCTOS
        // ==========================================

        const tableTop = infoY + 15;

        const columns = {
            producto: 50,
            cantidad: 320,
            precio: 390,
            subtotal: 485
        };

        const rowHeight = 25;

        // Encabezado azul
        doc.rect(40, tableTop, 515, 25)
            .fill('#005596');

        doc.fillColor('#FFFFFF')
            .font('Helvetica-Bold')
            .fontSize(9);

        doc.text('Producto', columns.producto, tableTop + 8);
        doc.text('Cantidad', columns.cantidad, tableTop + 8);
        doc.text('Precio Unit.', columns.precio, tableTop + 8);
        doc.text('Subtotal', columns.subtotal, tableTop + 8);

        // Filas de productos
        let currentY = tableTop + 25;

        (order.products || []).forEach(item => {

            const nombreProducto =
                item.product?.name ||
                item.product?.nombre ||
                'Producto sin nombre';

            const cantidad = Number(item.quantity || 0);
            const precio = Number(item.price || 0);

            const subtotal = cantidad * precio;

            // Fondo blanco y bordes
            doc.rect(40, currentY, 515, rowHeight)
                .strokeColor('#EEEEEE')
                .stroke();

            doc.fillColor('#333333')
                .font('Helvetica')
                .fontSize(9);

            doc.text(nombreProducto, columns.producto, currentY + 8, {
                width: 250,
                ellipsis: true
            });

            doc.text(cantidad.toString(), columns.cantidad, currentY + 8);

            doc.text(`$${precio.toFixed(2)}`, columns.precio, currentY + 8);

            doc.text(`$${subtotal.toFixed(2)}`, columns.subtotal, currentY + 8);

            currentY += rowHeight;
        });

        // ==========================================
        // TOTAL DE LA FACTURA
        // ==========================================

        const totalY = currentY + 20;

        doc.fillColor('#005596')
            .font('Helvetica-Bold')
            .fontSize(12);

        doc.text(
            `TOTAL PAGADO: $${Number(order.total || 0).toFixed(2)}`,
            350,
            totalY,
            {
                width: 205,
                align: 'right'
            }
        );

        // ==========================================
        // FINALIZAR DOCUMENTO
        // ==========================================

        doc.end();
    });
};