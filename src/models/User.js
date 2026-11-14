import {Schema, model} from 'mongoose';
import bcrypt from 'bcryptjs';

const userSchema = new Schema({
    name: {
        type: String,
        required: true,
        trim: true
    },
    lastname:{
        type: String,
        required: true,
        trim: true
    },
    addresses: [
        {
            mainStreet: { type: String, required: true, trim: true },      // Calle principal
            houseNumber: { type: String, required: true, trim: true },     // Número de casa / edificio
            crossStreet: { type: String, trim: true },                     // Calle transversal
            sector: { type: String, required: true, trim: true },          // Sector / Barrio
            reference: { type: String, trim: true },                       // Referencia cercana
            city: { 
                type: String, 
                required: true, 
                trim: true, 
                default: 'Quito' // <--- Ciudad por defecto establecida automáticamente
            },
            alias: { type: String, trim: true, default: 'Principal' },     // Opcional, por defecto "Principal"
            isDefault: { type: Boolean, default: false },                  // Define si es la dirección principal de envío
            status: { type: Boolean, default: true }
        }
    ],
    phone:{
        type: String,
        trim: true,
        default:null
    }
    ,
    email: {
        type: String,
        required: true,
        trim: true,
        unique: true
    },
    password: {
        type: String,
        required: true
    },
    status:{
        type: Boolean,
        default: true
    },
    token:{
        type: String,
        default: null
    },
    confirmEmail:{
        type: Boolean,
        default: false
    },
    mustChangePassword: {
    type: Boolean,
    default: false
    },
    role:{
        type: String,
        enum: ['ADMIN', 'EMPLEADO' ,'CLIENTE'],
        default: 'CLIENTE'
    }
},{
    timestamps: true
});

// Method to encrypt password
userSchema.methods.encryptPassword = async function(password){
    const salt = await bcrypt.genSalt(10);
    const passwordEncrypt= await bcrypt.hash(password, salt);
    return passwordEncrypt;
};

// Method to verify if the password is the same as the BDD
userSchema.methods.matchPassword = async function(password){
    const response = await bcrypt.compare(password, this.password);
    return response;
};

// Method to create a token for the user
userSchema.methods.createToken = function(){
    const generatedToken = Math.random().toString(36).slice(2);
    this.token = generatedToken;
    return generatedToken;
};

export default model('User', userSchema);