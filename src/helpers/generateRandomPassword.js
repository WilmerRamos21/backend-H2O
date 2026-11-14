import {randomInt} from 'node:crypto'

export const generarPasswordTemporal = (longitud = 16 ) => {
    const mayusculas = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";

    const minusculas = "abcdefghijklmnopqrstuvwxyz";

    const numeros = "0123456789";

    const especiales = "!@#$%^&*()-+";

    const caracteres = mayusculas + minusculas + numeros + especiales;

    // Garantizar que contenga al menos un carácter de cada tipo

    const password = [

        mayusculas[randomInt(mayusculas.length)],

        minusculas[randomInt(minusculas.length)],

        numeros[randomInt(numeros.length)],

        especiales[randomInt(especiales.length)]

    ];

    // Completar la longitud restante

    for (let i = password.length; i < longitud; i++) {

        password.push(caracteres[randomInt(caracteres.length)]);

    }

    // Mezclar los caracteres aleatoriamente

    for (let i = password.length - 1; i > 0; i--) {

        const j = randomInt(i + 1);

        [password[i], password[j]] = [password[j], password[i]];

    }

    return password.join("");
}

