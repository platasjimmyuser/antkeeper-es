// ============================================================
// ANTKEEPER ES
// ANALIZADOR DE FOTOGRAFÍAS
// PRUEBA INDEPENDIENTE
// ============================================================


let imagenBase64 = "";
let imagenMime = "";


// ============================================================
// ELEMENTOS
// ============================================================

const inputImagen =
    document.getElementById("imagen");

const inputApiKey =
    document.getElementById("apiKey");

const imagenVista =
    document.getElementById("foto");

const botonAnalizar =
    document.getElementById("analizar");

const botonLimpiar =
    document.getElementById("limpiar");

const estado =
    document.getElementById("estado");

const resultados =
    document.getElementById("resultados");


// ============================================================
// SELECCIONAR IMAGEN
// ============================================================

inputImagen.addEventListener("change", function () {


    const archivo = this.files[0];


    if (!archivo) {

        return;

    }


    if (!archivo.type.startsWith("image/")) {

        mostrarEstado(
            "❌ El archivo seleccionado no es una imagen."
        );

        return;

    }


    imagenMime = archivo.type;


    const lector = new FileReader();


    lector.onload = function (evento) {


        imagenBase64 =
            evento.target.result.split(",")[1];


        imagenVista.src =
            evento.target.result;


        imagenVista.style.display =
            "block";


        botonAnalizar.disabled =
            false;


        mostrarEstado(
            "✅ Fotografía preparada. Pulsa «Analizar fotografía»."
        );


    };


    lector.onerror = function () {

        mostrarEstado(
            "❌ No se pudo leer la fotografía."
        );

    };


    lector.readAsDataURL(archivo);


});


// ============================================================
// ANALIZAR
// ============================================================

botonAnalizar.addEventListener(
    "click",
    analizarFotografia
);


async function analizarFotografia() {


    const apiKey =
        inputApiKey.value.trim();


    if (!apiKey) {

        mostrarEstado(
            "❌ Introduce primero tu API Key de Gemini."
        );

        return;

    }


    if (!imagenBase64) {

        mostrarEstado(
            "❌ Selecciona primero una fotografía."
        );

        return;

    }


    botonAnalizar.disabled =
        true;


    resultados.classList.add(
        "oculto"
    );


    mostrarEstado(
        "🤖 Analizando fotografía... Esto puede tardar unos segundos."
    );


    try {


        const respuesta =
            await enviarImagenAGemini(
                apiKey,
                imagenBase64,
                imagenMime
            );


        const datos =
            interpretarRespuesta(respuesta);


        if (!datos) {

            throw new Error(
                "La IA no devolvió un resultado válido."
            );

        }


        mostrarResultados(datos);


        mostrarEstado(
            "✅ Análisis terminado."
        );


    } catch (error) {


        console.error(
            "Error analizando fotografía:",
            error
        );


        mostrarEstado(
            "❌ Error: " +
            error.message
        );


    } finally {


        botonAnalizar.disabled =
            false;

    }

}


// ============================================================
// ENVIAR IMAGEN A GEMINI
// ============================================================

async function enviarImagenAGemini(
    apiKey,
    base64,
    mimeType
) {


    const modelo =
        "gemini-3.7-flash";


    const url =
        "https://generativelanguage.googleapis.com/v1beta/models/" +
        modelo +
        ":generateContent?key=" +
        encodeURIComponent(apiKey);


    const instrucciones = `

Eres un asistente especializado en el análisis visual
de colonias de hormigas.

Analiza cuidadosamente la fotografía proporcionada.

Debes intentar identificar y contar:

1. Reina
2. Obreras
3. Huevos
4. Larvas
5. Pupas

IMPORTANTE:

- No inventes individuos que no puedas distinguir.
- Si una categoría no puede identificarse con suficiente claridad,
  utiliza 0 y explícalo en observaciones.
- Los huevos pueden aparecer agrupados.
- Las larvas pueden estar agrupadas.
- Las pupas pueden estar agrupadas.
- Las hormigas pueden ocultarse unas detrás de otras.
- Si no puedes contar exactamente una categoría, proporciona
  la mejor estimación visual posible.
- No confundas semillas, restos de comida, arena, gotas de agua
  u otros objetos con hormigas.
- La reina debe diferenciarse de las obreras por su morfología
  cuando sea posible.

Devuelve EXCLUSIVAMENTE un objeto JSON con esta estructura:

{
  "reina": 0,
  "obreras": 0,
  "huevos": 0,
  "larvas": 0,
  "pupas": 0,
  "observaciones": ""
}

Todos los valores numéricos deben ser números enteros.

En observaciones explica brevemente si alguna categoría
ha sido difícil de contar o si existen elementos ocultos.
`;


    const cuerpo = {

        contents: [

            {

                parts: [

                    {
                        text:
                            instrucciones
                    },

                    {

                        inline_data: {

                            mime_type:
                                mimeType,

                            data:
                                base64

                        }

                    }

                ]

            }

        ],

        generationConfig: {

            responseMimeType:
                "application/json"

        }

    };


    const respuesta =
        await fetch(
            url,
            {

                method: "POST",

                headers: {

                    "Content-Type":
                        "application/json"

                },

                body:
                    JSON.stringify(cuerpo)

            }
        );


    const texto =
        await respuesta.text();


    if (!respuesta.ok) {

        let mensaje =
            "Error de Gemini.";

        try {

            const error =
                JSON.parse(texto);

            mensaje =
                error.error?.message ||
                mensaje;

        } catch {

            mensaje =
                texto ||
                mensaje;

        }


        throw new Error(
            mensaje
        );

    }


    return JSON.parse(texto);

}


// ============================================================
// INTERPRETAR RESPUESTA
// ============================================================

function interpretarRespuesta(respuesta) {


    try {


        const texto =
            respuesta
            ?.candidates?.[0]
            ?.content?.parts?.[0]
            ?.text;


        if (!texto) {

            return null;

        }


        const datos =
            JSON.parse(texto);


        return {

            reina:
                numeroSeguro(
                    datos.reina
                ),

            obreras:
                numeroSeguro(
                    datos.obreras
                ),

            huevos:
                numeroSeguro(
                    datos.huevos
                ),

            larvas:
                numeroSeguro(
                    datos.larvas
                ),

            pupas:
                numeroSeguro(
                    datos.pupas
                ),

            observaciones:
                datos.observaciones ||
                ""

        };


    } catch (error) {


        console.error(
            "No se pudo interpretar la respuesta:",
            error
        );


        return null;

    }

}


// ============================================================
// ASEGURAR NÚMERO
// ============================================================

function numeroSeguro(valor) {


    const numero =
        Number(valor);


    if (!Number.isFinite(numero)) {

        return 0;

    }


    return Math.max(
        0,
        Math.round(numero)
    );

}


// ============================================================
// MOSTRAR RESULTADOS
// ============================================================

function mostrarResultados(datos) {


    document.getElementById("reina").value =
        datos.reina;


    document.getElementById("obreras").value =
        datos.obreras;


    document.getElementById("huevos").value =
        datos.huevos;


    document.getElementById("larvas").value =
        datos.larvas;


    document.getElementById("pupas").value =
        datos.pupas;


    document.getElementById("observaciones").textContent =
        datos.observaciones ||
        "La IA no ha proporcionado observaciones.";


    resultados.classList.remove(
        "oculto"
    );

}


// ============================================================
// ESTADO
// ============================================================

function mostrarEstado(texto) {


    estado.textContent =
        texto;

}


// ============================================================
// LIMPIAR
// ============================================================

botonLimpiar.addEventListener(
    "click",
    function () {


        inputImagen.value =
            "";


        imagenBase64 =
            "";


        imagenMime =
            "";


        imagenVista.src =
            "";


        imagenVista.style.display =
            "none";


        resultados.classList.add(
            "oculto"
        );


        botonAnalizar.disabled =
            true;


        mostrarEstado(
            "Esperando una fotografía."
        );


    }
);