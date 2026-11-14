import User from '../models/User.js';
import Cart from '../models/Cart.js';
import Product from '../models/Products.js';
import Order from '../models/Order.js';
import { generarNumeroPedido } from '../helpers/generateOrderNumber.js';
import Stripe from 'stripe';
import { generarFacturaPDF } from '../helpers/generateInvoice.js';
import { enviarFacturaCorreo } from '../helpers/sendInvoice.js';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);

export const pagarCarrito = async(req, res) => {
    try {
        const { paymentMethodId, shippingAddress } = req.body;

        if (!shippingAddress) {
            return res.status(400).json({ msg: "La dirección de envío es obligatoria" });
        }

        // Validación opcional de campos críticos de envío
        if (!shippingAddress.mainStreet || !shippingAddress.houseNumber || !shippingAddress.sector) {
            return res.status(400).json({ msg: "Faltan datos obligatorios en la dirección de envío (Calle principal, número y sector)" });
        }

        if (!paymentMethodId) {
            return res.status(400).json({ msg: "paymentMethodId no proporcionado" });
        }

        const cart = await Cart.findOne({ user: req.user._id }).populate("products.product");

        if (!cart || cart.products.length === 0) {
            return res.status(400).json({ msg: "Carrito Vacío" });
        }

        const user = await User.findById(req.user._id);

        let totalCentavos = 0;
        let orderProducts = [];

        // Validar stock y Cálculo de valor total
        for (const item of cart.products) {
            const product = item.product;

            if (product.stock < item.quantity) {
                return res.status(400).json({ msg: `Stock insuficiente para ${product.name}` });
            }
            const precioFinal = product.price - (product.price * product.discount / 100);
            const precioCentavos = Math.round(precioFinal * 100);

            totalCentavos += precioCentavos * item.quantity;

            orderProducts.push({
                product: product._id,
                quantity: item.quantity,
                price: precioCentavos / 100
            });
        }

        const total = totalCentavos / 100;

        const MONTO_MINIMO = 1000; // $10.00 en centavos

        if (totalCentavos < MONTO_MINIMO) {
            return res.status(400).json({
                msg: `El monto mínimo de compra es de $10.00. Tu carrito tiene un total de $${total.toFixed(2)}.`
            });
        }

        // Crear cliente Stripe
        const clienteStripe = await stripe.customers.create({
            name: user.name,
            email: user.email
        });

        // Crear pago
        const payment = await stripe.paymentIntents.create({
            amount: totalCentavos,
            currency: "usd",
            description: "Compra en Ferreteria H2O",
            payment_method: paymentMethodId,
            confirm: true,
            customer: clienteStripe.id,
            receipt_email: user.email,
            automatic_payment_methods: {
                enabled: true,
                allow_redirects: "never"
            }
        });

        // Si el pago se realizó con éxito
        if (payment.status === "succeeded") {
            // Crear orden con los nuevos campos de dirección estructurada
            const order = new Order({
                orderNumber: await generarNumeroPedido(),
                user: req.user._id,
                products: orderProducts,
                total,
                status: "Pagado",
                paymentId: payment.id,
                shipment: {
                    status: "Preparando envío",
                    history: [
                        {
                            status: "Preparando envío",
                            date: new Date(),
                            responsible: null,
                        }
                    ]
                },
                shippingAddress: {
                    mainStreet: shippingAddress.mainStreet,
                    houseNumber: shippingAddress.houseNumber,
                    crossStreet: shippingAddress.crossStreet || "",
                    sector: shippingAddress.sector,
                    reference: shippingAddress.reference || "",
                    city: shippingAddress.city || "Quito",
                    phone: shippingAddress.phone || req.user.phone
                }
            });
            await order.save();

            // Descontar Stock
            for (const item of cart.products) {
                await Product.findByIdAndUpdate(item.product._id, {
                    $inc: { stock: -item.quantity }
                });
            }
            // Vaciar Carrito
            cart.products = [];
            await cart.save();

            // 👇 NO bloquea la respuesta
            try {
                await order.populate('products.product');
                const pdfBuffer = await generarFacturaPDF(order, user);
                console.log('Enviando correo...');
                await enviarFacturaCorreo(user, pdfBuffer, order);
                console.log('Intento de envío finalizado');
            } catch (err) {
                console.error("Error enviando factura:", err);
            }
            
            // Respuesta Final
            return res.status(200).json({
                msg: "Pago realizado con éxito",
                order
            });

        } else {
            return res.status(400).json({
                msg: `Pago no completado: ${payment.status}`
            });
        }

    } catch (error) {
        console.error(error);
        res.status(500).json({ msg: `❌ Error en el servidor: - ${error.message}` });
    }
};