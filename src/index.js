import app from './server.js';
import dotenv from 'dotenv';
import connection from './database.js';



dotenv.config();


// Puerto del servidor 
const PORT = process.env.PORT || 3000

// Inicializar el servidor
const iniciarServidor = async () => {
    try{
        await connection()
        app.listen(PORT, () => {
            console.log(`Servidor ejecutandose en el puerto ${PORT}`)
        })


    }catch(error){
        console.error("Error al iniciar el servidor: ", error)
        process.exit(1)
    }
}
iniciarServidor()