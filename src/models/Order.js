import {Schema, model} from 'mongoose';

const shipmentHistorySchema = new Schema({
    status: {
        type: String, 
        enum: [
            "Preparando envío",
            "Envío en curso",
            "Envío completado"
        ],
        required: true
    },
    date: {
        type: Date,
        default: Date.now(),
    },
    responsible: {
        type: Schema.Types.ObjectId,
        ref: 'User',
    }
}, { _id: false });

const orderSchema = new Schema({
    orderNumber: {
        type: String,
        unique: true,
        required: true,
    },
    user: {
        type: Schema.Types.ObjectId,
        ref: 'User',
        required: true,
    },
    products: [{
        product: {
            type: Schema.Types.ObjectId,
            ref: 'Product'
        },
        quantity: Number,
        price: Number
    }],
    total: Number,
    status:{
        type: String,
        enum: ["Pendiente", "Pagado"],
        default: 'Pendiente'
    },
    paymentId: String,
    shipment:{
        status: {
            type: String,
            enum: [
                "Preparando envío",
                "Envío en curso",
                "Envío completado"
            ]
        },
        history: [shipmentHistorySchema]
    },
    // --- NUEVA ESTRUCTURA DE DIRECCIÓN DE ENVÍO ---
    shippingAddress: {
        mainStreet: { type: String, required: true },
        houseNumber: { type: String, required: true },
        crossStreet: { type: String },
        sector: { type: String, required: true },
        reference: { type: String },
        city: { type: String, required: true, default: 'Quito' },
        phone: { type: String, required: true }
    }
},{
    timestamps: true
});

export default model('Order', orderSchema);