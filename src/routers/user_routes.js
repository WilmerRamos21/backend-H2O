import { Router } from 'express';
import {
    actualizarPassword,
    actualizarPerfil,
    perfil,
    login,
    registro,
    confirmarEmail,
    recuperarPassword,
    comprobarTokenPassword,
    nuevoPassword,
    listarUsuarios,
    obtenerUsuarioPorId,
    crearEmpleado, 
    cambiarRol,
    cambiarEstado,
    agregarDireccion,
    borrarDireccion,
    actualizarEmail
} from '../controllers/user_controller.js';

import { verificarTokenJWT } from '../middlewares/JWT.js';
import {authorizeRoles} from '../middlewares/roles.js';

const router = Router();

// 🔓 Públicas
router.post('/registro', registro);
router.get('/confirmar/:token', confirmarEmail);
router.post('/login', login);

router.post('/recuperar-password', recuperarPassword);
router.get('/recuperar-password/:token', comprobarTokenPassword);
router.post('/nuevo-password/:token', nuevoPassword);

// 🔐 Privadas (cualquier usuario autenticado)
router.get('/perfil', verificarTokenJWT, perfil);
router.put('/actualizar-perfil', verificarTokenJWT, actualizarPerfil);
router.put('/actualizar-password', verificarTokenJWT, actualizarPassword);
router.put('/actualizar-correo', verificarTokenJWT, actualizarEmail)

// Rutas para direcciones
router.post('/direcciones', verificarTokenJWT, agregarDireccion)
router.put('/direcciones/:id', verificarTokenJWT, borrarDireccion)


// 🔐 Privadas (solo admin)
router.get('/listar-usuarios', verificarTokenJWT, authorizeRoles("ADMIN"), listarUsuarios);
router.get('/obtener-usuario/:id', verificarTokenJWT, authorizeRoles("ADMIN"), obtenerUsuarioPorId);
router.post('/crear-empleado', verificarTokenJWT, authorizeRoles("ADMIN"), crearEmpleado);
router.put('/role/:id', verificarTokenJWT, authorizeRoles("ADMIN"), cambiarRol);
router.put('/cambiar-estado/:id', verificarTokenJWT, authorizeRoles("ADMIN"), cambiarEstado);




export default router;