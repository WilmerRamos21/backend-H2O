import User from "../models/User.js";
import mongoose from "mongoose";
import { sendMailToRecoveryPassword, sendMailToRegister, sendMailToRegisterEmployed } from "../helpers/sendMail.js";
import { crearTokenJWT } from "../middlewares/JWT.js";
import validator from 'validator';
import { generarPasswordTemporal } from "../helpers/generateRandomPassword.js";

// SPRINT 1 - Autenticación y registro de usuarios


const NAME_REGEX = /^[A-Za-zÁÉÍÓÚÜáéíóúüÑñ\s]+$/;
const PHONE_REGEX = /^[0-9]{7,10}$/;

const DOMINIOS_PERMITIDOS = new Set([
    "gmail.com",
    "outlook.com",
    "hotmail.com",
    "live.com",
    "epn.edu.ec"
]);

export const registro = async (req, res) => {
    try {
        let {name, lastname, email, password, phone } = req.body ?? {};

        // 1. Verificar que todos los datos existan y sean cadenas de texto
        if (
            typeof email !== "string" || 
            typeof name !== "string" || 
            typeof lastname !== "string" ||
            typeof password !== "string" || 
            typeof phone !== "string"
        ){
            return res.status(400).json({
                msg: "Todos los campos son obligatorios y deben ser texto válido."
            })
        }

        // 2. Nornalizar y limpiar espacios
        email = email.toLowerCase().trim();
        name = name.trim().replace(/\s+/g, " ");
        lastname = lastname.trim().replace(/\s+/g, " ");
        phone = phone.trim();

        if (!name || !lastname || !email || !password || !phone) {
            return res.status(400).json({
                msg: 'Llenar todos los campos obligatorios'
            });
        }

        // 3. Validar longitud del Nombre (ej: entre 3 y 50 caracteres/ espacios)
        if (name.length < 3 || name.length > 50 || !NAME_REGEX.test(name)) {
            return res.status(400).json({ 
                msg: 'El nombre debe tener entre 3 y 50 caracteres y contener solo letras' 
            });
        }
        // 4. Validar longitud del Apellido (ej: entre 2 y 50 caracteres)
        if (lastname.length < 3 || lastname.length > 50 || !NAME_REGEX.test(lastname)) {
            return res.status(400).json({ 
                msg: 'El apellido debe tener entre 3 y 50 caracteres y contener solo letras' 
            });
        }

        if (!PHONE_REGEX.test(phone)) {
            return res.status(400).json({ 
                msg: "El número de contacto debe contener solo números y tener entre 7 y 10 dígitos" 
            });
        }

        // 5. Validar formato y dominio de correo 
        if (!validator.isEmail(email)) {
            return res.status(400).json({
                msg: 'El formato del correo no es válido'
            });
        }

        const dominio = email.split('@')[1];
        if (!DOMINIOS_PERMITIDOS.has(dominio)){
            return res.status(400).json({
                msg: "Solo se permiten correos de Gmail, Outlook o EPN."
            })
        }

        // 6. Validar la longitud y complejidad de la contraseña
        const passwordRegex = /^(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*()-+])[A-Za-z\d!@#$%^&*()-+]{8,}$/;
        if (!passwordRegex.test(password)) {
            return res.status(400).json({ msg: 'La contraseña debe tener al menos 8 caracteres, incluyendo al menos una letra mayúscula, un carácter especial y un número.' });
        }

        // 7. Validar que no se repitan correos ya registrados
        const verifyEmailBDD = await User.findOne({ email });
        if (verifyEmailBDD) return res.status(400).json({ msg: 'El correo ya está registrado' });

        // 8. Crear un nuevo usuario
        const newUser = new User({ name, lastname, email, password, phone });
        
        // 9. Encriptar el password
        newUser.password = await newUser.encryptPassword(password);
        
        // 10. Generar un token
        const token = newUser.createToken();
        
        // 11. Guardar el usuario en la base de datos PRIMERO
        await newUser.save();
        
        // 12. Enviar email con el token (con su respectivo manejo de errores)
        try {
            await sendMailToRegister(email, token);
        } catch (mailError) {
            console.error("Error al enviar el correo de confirmación: ", mailError);
        }

        res.status(201).json({ msg: 'Revisa tu correo electrónico para confirmar tu cuenta' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ msg: `❌ Error en el servidor: - ${error}` });
    }
};

export const confirmarEmail = async (req, res) => {
    try {
        const { token } = req.params;
        const userBDD = await User.findOne({ token });
        
        if (!userBDD) return res.status(400).json({ msg: 'Token no válido o cuenta ya verificada' });
        
        userBDD.confirmEmail = true;
        userBDD.token = null;
        await userBDD.save();
        
        res.status(200).json({ msg: 'Correo electrónico confirmado correctamente, ya puedes iniciar sesión' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ msg: `❌ Error en el servidor: - ${error}` });
    }
};

export const recuperarPassword = async (req, res) => {
    try {
        let { email } = req.body;

        if (typeof email !== "string"){
            return res.status(400).json({
                msg: "El correo es obligatorio y deben ser texto válido"
            })
        }

        if (!email) return res.status(400).json({ msg: 'El correo es obligatorio' });
        
        // Normalizar el correo electronico a minúsculas
        email = email.toLowerCase().trim();

        // 1. Validar sintaxis básica
        if (!validator.isEmail(email)) {
            return res.status(400).json({ msg: 'El formato del correo no es válido' });
        }

        const dominio = email.split("@")[1];
        if (!DOMINIOS_PERMITIDOS.has(dominio)){
            return res.status(400).json({
                msg: "Solo se permiten correos de Gmail, Outlook o EPN"
            })
        }
        
        const userBDD = await User.findOne({ email });
        if (!userBDD) return res.status(400).json({ msg: 'No existe una cuenta con ese correo' });
        
        const token = userBDD.createToken();
        userBDD.token = token;
        await sendMailToRecoveryPassword(email, token);
        await userBDD.save();
        
        res.status(200).json({ msg: 'Revisa tu correo electrónico para restablecer tu contraseña' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ msg: `❌ Error en el servidor: - ${error}` });
    }
};

export const comprobarTokenPassword = async (req, res) => {
    try {
        const { token } = req.params;
        const userBDD = await User.findOne({ token });
        
        if (!userBDD || userBDD.token !== token) return res.status(400).json({ msg: 'Token no válido, no se puede validar tu cuenta' });
        
        res.status(200).json({ msg: 'Token válido, puedes restablecer tu contraseña' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ msg: `❌ Error en el servidor: - ${error}` });
    }
}

export const nuevoPassword = async (req, res) => {
    try {
        let { password, confirmPassword } = req.body;
        const { token } = req.params;

        if (typeof password !== "string" || typeof confirmPassword !== "string"){
            return res.status(400).json({
                msg: "Todos los campos osn obligatorios y deben se cadenas de texto. "
            })
        }
        
        if (!password || !confirmPassword) return res.status(400).json({ msg: 'Llenar todos los campos obligatorios' });

        if (password !== confirmPassword) return res.status(400).json({ msg: "Los passwords no coinciden" });

        // Validar la longitud y complejidad de la contraseña
        const passwordRegex = /^(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*()-+])[A-Za-z\d!@#$%^&*()-+]{8,}$/;
        if (!passwordRegex.test(password) || !passwordRegex.test(confirmPassword)) {
            return res.status(400).json({ msg: 'La contraseña debe tener al menos 8 caracteres, incluyendo al menos una letra mayúscula, un carácter especial y un número.' });
        }
        
        const userBDD = await User.findOne({ token });
        if (!userBDD) return res.status(400).json({ msg: "No se puede validar la cuenta." });
        
        userBDD.token = null;
        userBDD.password = await userBDD.encryptPassword(password);
        await userBDD.save();
        
        res.status(200).json({ msg: 'Contraseña restablecida correctamente, ya puedes iniciar sesión' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ msg: `❌ Error en el servidor: - ${error}` });
    }
}

export const login = async (req, res) => {
    try {
        let { email, password } = req.body;

        if (typeof email !== "string" || typeof password !== "string"){
            return res.status(400).json({
                msg: "Todos los campos son obligatorios y deben ser texto válido."
            })
        }

        if (!email || !password) return res.status(400).json({ msg: 'Llenar todos los campos obligatorios' });
        
        email = email.toLowerCase().trim();

        const userBDD = await User.findOne({ email });
        if (!userBDD) return res.status(400).json({ msg: 'Credenciales incorrectas' });

        if (!userBDD.confirmEmail) return res.status(400).json({ msg: 'Tu correo electrónico no ha sido confirmado' });
        
        const verificarPassword = await userBDD.matchPassword(password);
        if (!verificarPassword) return res.status(401).json({ msg: 'Credenciales incorrectas' });
        
        const token = crearTokenJWT(userBDD._id, userBDD.role);
        
        res.status(200).json({
            token,
            name: userBDD.name,
            role: userBDD.role,
            email: userBDD.email,
            _id: userBDD._id,
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ msg: `❌ Error en el servidor: - ${error}` });
    }
}

export const perfil = (req, res) => {
    const { name, lastname, email, phone, addresses, role, _id } = req.user;

    res.status(200).json({
        name,
        lastname,
        email,
        phone,
        addresses,
        role,
        _id
    });
};

export const actualizarPerfil = async (req, res) => {
    try {
        let { name, lastname, phone } = req.body ?? {};

        if (
            typeof name !== "string" || 
            typeof lastname !== "string" || 
            typeof phone !== "string" 
        ){
            return res.status(400).json({
                msg:"Todos los campos son obligatorios y deben ser texto válido."
            })
        }

        // Normalizar nombre - apellido - telefono
        name = name.trim().replace(/\s+/g, " ")
        lastname = lastname.trim().replace(/\s+/g, " ")
        phone = phone.trim()
        
        if (!name || !lastname || !phone) {
            return res.status(400).json({ msg: 'Llenar todos los campos obligatorios' });
        }

        // 1. Validar longitud del Nombre (ej: entre 3 y 50 caracteres)
        if (name.length < 3 || name.length > 50 || !NAME_REGEX.test(name)) {
            return res.status(400).json({ 
                msg: 'El nombre debe tener entre 3 y 50 caracteres y contener solo letras' 
            });
        }
        // 2. Validar longitud del Apellido (ej: entre 3 y 50 caracteres)
        if (lastname.length < 3 || lastname.length > 50 || !NAME_REGEX.test(lastname)) {
            return res.status(400).json({ 
                msg: 'El apellido debe tener entre 3 y 50 caracteres y contener solo letras' 
            });
        }
        // 3. Validar longitud del Teléfono (ej: entre 7 y 10 dígitos)
        if (!PHONE_REGEX.test(phone)) {
            return res.status(400).json({ 
                msg: "El número de contacto debe contener solo números y tener entre 7 y 10 dígitos" 
            });
        }

        const userBDD = await User.findById(req.user._id);
        if (!userBDD) return res.status(404).json({ msg: 'Usuario no encontrado' });

        userBDD.name = name;
        userBDD.lastname = lastname;
        userBDD.phone = phone;

        await userBDD.save();

        const { _id, role, email } = userBDD;

        res.status(200).json({
            msg: 'Perfil actualizado correctamente',
            user: {
                _id,
                name: userBDD.name,
                lastname: userBDD.lastname,
                email, // Se devuelve el actual para la UI
                phone: userBDD.phone,
                role
            }
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({ msg: '❌ Error en el servidor' });
    }
};

export const actualizarEmail = async (req, res) => {
    try {
        // 1. Obtener los datos del body
        let { passwordActual, nuevoEmail } = req.body;
        // 2. Validar los campos
        if (
            typeof passwordActual !== "string" ||
            typeof nuevoEmail !== "string" ||
            !passwordActual.trim() ||
            !nuevoEmail.trim()
        ) {
            return res.status(400).json({
                msg: "Todos los campos son obligatorios y deben ser texto válido"
            });
        }
        // 3. Buscar al usuario
        const userBDD = await User.findById(req.user._id);
        if (!userBDD) {
            return res.status(404).json({
                msg: "Usuario no encontrado"
            });
        }
        // 4. Verificar la contraseña actual
        const verificarPassword = await userBDD.matchPassword(passwordActual);
        if (!verificarPassword) {
            return res.status(400).json({
                msg: "Contraseña actual incorrecta"
            });
        }
        // 5. Normalizar el correo
        nuevoEmail = nuevoEmail.toLowerCase().trim();
        // 6. Validar formato del correo
        if (!validator.isEmail(nuevoEmail)) {
            return res.status(400).json({
                msg: "El formato del correo no es válido"
            });
        }
        // 7. Validar dominios permitidos
        const dominio = nuevoEmail.split('@')[1];

        if (!DOMINIOS_PERMITIDOS.has(dominio)) {
            return res.status(400).json({
                msg: "Solo se permiten correos de Gmail, Outlook o EPN."
            });
        }
        // 8. Verificar que el correo no pertenezca a otro usuario
        const emailExistente = await User.findOne({
            email: nuevoEmail,
            _id: { $ne: req.user._id }
        });
        if (emailExistente) {
            return res.status(400).json({
                msg: "El correo ingresado ya está en uso."
            });
        }
        // 9. Actualizar el correo
        userBDD.email = nuevoEmail;
        await userBDD.save();
        
        return res.status(200).json({
            msg: "Correo electrónico actualizado correctamente",
            email: userBDD.email
        });

    } catch (error) {
        console.error(error);

        return res.status(500).json({
            msg: `Error en el servidor: ${error.message}`
        });
    }
};

export const actualizarPassword = async (req, res) => {
    try {

        let { passwordActual, passwordNuevo, confirmPassword} = req.body;

        if (
            typeof passwordActual !== "string" || 
            typeof passwordNuevo !== "string" ||
            typeof confirmPassword !== "string"
        ){
            return res.status(400).json({
                msg: "Todos los campos son obligatorios y deben ser texto válido"
            })
        }

        // 1. Validar que los campos obligatorios existan
        if (!passwordActual || !passwordNuevo || !confirmPassword) {
            return res.status(400).json({ msg: 'Llenar todos los campos obligatorios' });
        }

        // Doble validación en backend de que coincidan las nuevas contraseñas
        if (confirmPassword && passwordNuevo !== confirmPassword) {
            return res.status(400).json({ msg: "Las nuevas contraseñas no coinciden" });
        }

        // Buscar al usuario en base de datos
        const userBDD = await User.findById(req.user._id);
        if (!userBDD) return res.status(404).json({ msg: `No existe Usuario con ID: ${req.user._id}` });

        
        const verificarPassword = await userBDD.matchPassword(passwordActual);
        if (!verificarPassword) return res.status(401).json({ msg: 'Contraseña actual incorrecta' });

        // Validar la longitud y complejidad de la contraseña
        const passwordRegex = /^(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*()-+])[A-Za-z\d!@#$%^&*()-+]{8,}$/;
        if (!passwordRegex.test(passwordNuevo)) {
            return res.status(400).json({ msg: 'La contraseña debe tener al menos 8 caracteres, incluyendo al menos una letra mayúscula, un carácter especial y un número.' });
        }
        
        userBDD.password = await userBDD.encryptPassword(passwordNuevo);
        await userBDD.save();
        
        res.status(200).json({ msg: 'Contraseña actualizada correctamente' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ msg: `❌ Error en el servidor: - ${error}` });
    }
}

export const agregarDireccion = async (req, res) => {
    try {
        const {mainStreet, houseNumber, crossStreet, sector, reference, city, alias, isDefault } = req.body ?? {};

        if (!mainStreet || !houseNumber || !sector){
            return res.status(400).json({msg:"Faltan campos obligatorios: calle principal, número de casa y sector son requeridos."})
        }

        const user = await User.findById(req.user._id);

        if (!user){
            return res.status(400).json({msg: "Usuario no encontrado."})
        }

        if (isDefault){
            user.addresses.forEach(addr =>{
                addr.isDefault = false // Se desmarcan las anteriores
            })
        }

        // Si es la primera dirección registrada, se marca como predeterminada
        const shouldBeDefault = isDefault || user.addresses.length === 0

        // Crear direccion

        user.addresses.push({ 
            mainStreet, 
            houseNumber, 
            crossStreet, 
            sector, 
            reference, 
            city: city || 'Quito', 
            alias: alias || 'Principal',
            isDefault: shouldBeDefault,
            status: true
        });
        await user.save();

        res.status(201).json({ 
            msg:"Direccion agregada correctamente",
            addresses: user.addresses 
        });
    } catch (error) {
        console.error("Error al crear la direccion: ",error);
        res.status(500).json({ msg: `❌ Error en el servidor: - ${error}` });
    }
}

export const borrarDireccion = async (req, res) => {
    try {
        const { id } = req.params;

        const usuario = await User.findOneAndUpdate(
            { 
                _id: req.user._id, 
                "addresses._id": id 
            },
            { 
                $set: { "addresses.$.status": false } 
            },
            { returnDocument: 'after' } 
        );

        if (!usuario) {
            return res.status(404).json({ msg: "❌ Dirección no encontrada" });
        }

        res.json({ 
            msg: "Dirección eliminada", 
            addresses: usuario.addresses 
        });

    } catch (error) {
        console.error("Error en eliminarDireccion:", error);
        res.status(500).json({ msg: "Error interno del servidor", error: error.message });
    }
};

// SPRINT 2 Gestión de roles de usuarios y administración

export const listarUsuarios = async (req, res) => {
    try {
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 10;
        const search = req.query.search?.trim() || "";

        const skip = (page - 1) * limit;

        // Filtro global de búsqueda
        const filtro = {};

        if (search) {
            filtro.$or = [
                { name: { $regex: search, $options: "i" } },
                { lastname: { $regex: search, $options: "i" } },
                { email: { $regex: search, $options: "i" } }
            ];
        }

        // Contar únicamente los usuarios que coinciden con la búsqueda
        const totalUsuarios = await User.countDocuments(filtro);

        // Obtener los usuarios filtrados y aplicar paginación
        const usuarios = await User.find(filtro)
            .select("-password -token -__v")
            .skip(skip)
            .limit(limit);

        const totalPaginas = Math.ceil(totalUsuarios / limit);

        res.status(200).json({
            usuarios,
            paginacion: {
                totalUsuarios,
                totalPaginas,
                paginaActual: page,
                limite: limit,
                tienePaginaAnterior: page > 1,
                tienePaginaSiguiente: page < totalPaginas
            }
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({
        msg: `Error en el servidor: ${error}`
        });
    }
};

export const obtenerUsuarioPorId = async (req, res) => {
    try {
        const { id } = req.params;
        if (!mongoose.Types.ObjectId.isValid(id)) return res.status(400).json({ msg: 'ID no válido' });
        
        const usuario = await User.findById(id).select("-password -token -__v");
        if (!usuario) return res.status(404).json({ msg: "Usuario no encontrado" });
        
        res.status(200).json(usuario);
    } catch (error) {
        console.error(error);
        res.status(500).json({ msg: `❌ Error en el servidor: - ${error}` });
    }
}

export const crearEmpleado = async (req, res) => {
    try {
        let { email, name, lastname, phone } = req.body ?? {};

        if (
            typeof email !== "string" || 
            typeof name !== "string" ||
            typeof lastname !== "string" ||
            typeof phone !== "string"
        ){
            return res.status(400).json({
                msg: "Todos los campos son obligatorios y deben ser texto válido"
            })
        }

        // 1. Normalizar el correo electrónico y limpiar espacios
        email = email.toLowerCase().trim();
        name = name.trim();
        lastname = lastname.trim();
        phone = phone.trim();

        // 2. Validación de campos obligatorios básicos
        if (!email || !name || !lastname || !phone) {
            return res.status(400).json({ msg: "Llenar todos los campos obligatorios" });
        }

        // 3. Validar longitud del Nombre (ej: entre 3 y 50 caracteres)
        if (name.length < 3 || name.length > 50 || !NAME_REGEX.test(name)) {
            return res.status(400).json({ 
                msg: 'El nombre debe tener entre 3 y 50 caracteres y contener solo letras' 
            });
        }
        // 4. Validar longitud del Apellido (ej: entre 3 y 50 caracteres)
        if (lastname.length < 3 || lastname.length > 50 || !NAME_REGEX.test(lastname)) {
            return res.status(400).json({ 
                msg: 'El apellido debe tener entre 3 y 50 caracteres y contener solo letras' 
            });
        }

        // 5. Validar sintaxis básica
        if (!validator.isEmail(email)) {
            return res.status(400).json({
                msg: 'El formato del correo no es válido'
            });
        }

        const dominio = email.split('@')[1];

        if (!DOMINIOS_PERMITIDOS.has(dominio)) {
            return res.status(400).json({
                msg: 'Solo se permiten correos de Gmail, Outlook o EPN.'
            });
        }
        // 6. Validar longitud del Teléfono (ej: entre 7 y 10 dígitos)
        if (!PHONE_REGEX.test(phone)) {
            return res.status(400).json({ 
                msg: 'El número de contacto debe contener solo números y tener entre 7 y 10 dígitos' 
            });
        }

        // 7. Verificar si el correo ya existe en la BDD
        const verificarEmailBDD = await User.findOne({ email });
        if (verificarEmailBDD) {
            return res.status(400).json({ msg: "El correo ya está registrado" });
        }

        // Generar contraseña temporal
        const password = generarPasswordTemporal()


        // 8. Crear el nuevo empleado controlando explícitamente los campos (Evita Mass Assignment)
        const nuevoEmpleado = new User({
            email,
            password, // Se encriptará más adelante
            name,     // Asegúrate de que coincida con el nombre del campo en tu modelo (name o nombre)
            lastname, // Asegúrate de que coincida con el modelo (lastname o apellido)
            phone,
            role: "EMPLEADO",
            confirmEmail: false,
            mustChangePassword: true,
        });

        nuevoEmpleado.token = nuevoEmpleado.createToken();
        nuevoEmpleado.password = await nuevoEmpleado.encryptPassword(password);

        // 9. Guardar en la base de datos PRIMERO
        await nuevoEmpleado.save();

        // 10. Enviar el correo con manejo de errores independiente
        try {
            await sendMailToRegisterEmployed(
                email, 
                nuevoEmpleado.token, 
                name,
                lastname, 
                password
            );
        } catch (mailError) {
            console.error("Error al enviar el correo al empleado: ", mailError);

            return res.status(201).json({
            msg: "Empleado creado, pero no se pudo enviar el correo. Solicita el reenvío de las credenciales."
            });
        }

        res.status(201).json({ msg: "Empleado creado y credenciales enviadas correctamente al correo electrónico" });

    } catch (error) {
        console.error("Error en crearEmpleado:", error);
        res.status(500).json({ msg: `❌ Error en el servidor: - ${error.message}` });
    }
}

export const cambiarRol = async (req, res) => { 
    try {
        const { id } = req.params;
        const { role } = req.body;

        if (req.user._id.toString() === id) {
            return res.status(400).json({ msg: "No puedes cambiar tu propio rol" });
        }
        
        const rolesValidos = ["ADMIN", "EMPLEADO", "CLIENTE"];
        if (!rolesValidos.includes(role)) return res.status(400).json({ msg: "Rol no válido" });

        const usuario = await User.findById(id);
        if (!usuario) {
            return res.status(404).json({ msg: "Usuario no encontrado" });
        }
        if (!usuario.status) {
            return res.status(400).json({ msg: "No se puede cambiar el rol de un usuario inactivo" });
        }

        usuario.role = role;
        await usuario.save();

        res.status(200).json({ msg: "Rol actualizado correctamente" });

    } catch (error) {
        console.error(error);
        res.status(500).json({ msg: `❌ Error en el servidor: - ${error}` });
    }
}

export const cambiarEstado = async (req, res) => { 
    try {
        const { id } = req.params;

        if (req.user._id.toString() === id) {
            return res.status(400).json({ msg: "No puedes desactivar tu propia cuenta" });
        }

        const usuario = await User.findById(id);
        if (!usuario) {
            return res.status(404).json({ msg: "Usuario no encontrado" });
        }
        
        usuario.status = !usuario.status;
        await usuario.save();

        res.status(200).json({ msg: `Usuario ${usuario.status ? "activado" : "desactivado"} correctamente` });
    } catch (error) {
        console.error(error);
        res.status(500).json({ msg: `❌ Error en el servidor: - ${error}` });
    }
}