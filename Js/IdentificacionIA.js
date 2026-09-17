const IdentificacionIA = {

colonia: null,
imagenBase64: "",
nombreFoto: "",
origenFoto: "",
indiceFoto: null,
ultimoResultado: null,
ultimaIdentificacionGuardada: false,


// ==================================================
// INICIAR
// ==================================================

iniciar(colonia) {

    if (!colonia || !colonia.id) {

        alert("No se ha podido identificar la colonia.");

        return;

    }


    this.colonia = colonia;
    this.imagenBase64 = "";
    this.nombreFoto = "";
    this.origenFoto = "";
    this.indiceFoto = null;
    this.ultimoResultado = null;
    this.ultimaIdentificacionGuardada = false;

    this.crearInterfaz();

},


// ==================================================
// INTERFAZ
// ==================================================

crearInterfaz() {

    const app =
        document.getElementById("app");

    if (!app) {

        return;

    }


    app.innerHTML = `

        <div class="contenedor">

            <button
                class="boton-secundario"
                id="btnVolverIdentificacion">
                ← Volver a la colonia
            </button>


            <h2>
                🔬 Identificación de especie
            </h2>


            <div class="tarjeta">

                <h3>
                    🐜 ${this.escaparHTML(
                        this.colonia.nombre
                    )}
                </h3>


                <p class="texto-secundario">
                    Haz una fotografía de la hormiga
                    o selecciona una imagen de la galería.
                </p>


                <div class="grupo-formulario">

                    <label>
                        🔑 API de Gemini
                    </label>

                    <input
                        type="password"
                        id="apiKeyIdentificacion"
                        placeholder="Introduce tu API Key"
                        autocomplete="off"
                    >

                    <small>
                        La clave se utiliza únicamente
                        para realizar la identificación.
                    </small>

                </div>


                <div class="botones-identificacion">

                    <label
                        for="fotoIdentificacion"
                        class="boton-principal"
                        style="display:block;text-align:center;cursor:pointer;">
                        📷 Seleccionar fotografía
                    </label>

                    <input
                        type="file"
                        id="fotoIdentificacion"
                        accept="image/*"
                        style="display:none;"
                    >


                    <button
                        class="boton-secundario"
                        id="btnGaleriaIdentificacion">
                        🖼️ Elegir de la galería
                    </button>

                </div>


                <div
                    id="nombreFotoIdentificacion"
                    style="margin-top:10px;">
                </div>


                <div
                    id="previewIdentificacion"
                    style="margin-top:15px;">
                </div>


                <button
                    class="boton-principal"
                    id="btnAnalizarIdentificacion"
                    style="width:100%;margin-top:15px;">
                    🤖 Identificar especie
                </button>

            </div>


            <div
                id="resultadoIdentificacion"
                style="margin-top:20px;">
            </div>


            <div
                id="historialIdentificaciones"
                style="margin-top:20px;">
            </div>

        </div>

    `;


    this.activarListeners();

    this.mostrarHistorial();

},


// ==================================================
// LISTENERS
// ==================================================

activarListeners() {

    const btnVolver =
        document.getElementById(
            "btnVolverIdentificacion"
        );

    if (btnVolver) {

        btnVolver.onclick = () => {

            mostrarColonia(
                Storage.obtenerColoniaPorId(
                    this.colonia.id
                )
            );

        };

    }


    const inputFoto =
        document.getElementById(
            "fotoIdentificacion"
        );

    if (inputFoto) {

        inputFoto.onchange =
            (evento) => {

                const archivo =
                    evento.target.files[0];

                if (!archivo) {

                    return;

                }

                this.cargarArchivo(
                    archivo
                );

            };

    }


    const btnGaleria =
        document.getElementById(
            "btnGaleriaIdentificacion"
        );

    if (btnGaleria) {

        btnGaleria.onclick = () => {

            this.mostrarGaleria();

        };

    }


    const btnAnalizar =
        document.getElementById(
            "btnAnalizarIdentificacion"
        );

    if (btnAnalizar) {

        btnAnalizar.onclick =
            () => this.analizar();

    }

},


// ==================================================
// CARGAR ARCHIVO
// ==================================================

cargarArchivo(archivo) {

    if (!archivo.type.startsWith("image/")) {

        alert(
            "Selecciona una imagen válida."
        );

        return;

    }


    const lector =
        new FileReader();


    lector.onload = (evento) => {

        this.imagenBase64 =
            evento.target.result;

        this.nombreFoto =
            archivo.name;

        this.origenFoto =
            "archivo";

        this.indiceFoto =
            null;


        this.mostrarPreview();

    };


    lector.readAsDataURL(
        archivo
    );

},


// ==================================================
// GALERÍA
// ==================================================

mostrarGaleria() {

    const galeria =
        this.colonia.foto?.galeria || [];


    if (galeria.length === 0) {

        alert(
            "Esta colonia todavía no tiene fotografías en la galería."
        );

        return;

    }


    let html = `

        <div class="tarjeta">

            <h3>
                🖼️ Fotografías de la colonia
            </h3>

            <div
                style="
                    display:grid;
                    grid-template-columns:repeat(2,1fr);
                    gap:10px;
                "
            >

    `;


    galeria.forEach(
        (foto, indice) => {

            html += `

                <button
                    class="foto-galeria-identificacion"
                    data-indice="${indice}"
                    style="
                        padding:4px;
                        border:0;
                        background:none;
                        cursor:pointer;
                    "
                >

                    <img
                        src="${foto.imagen}"
                        alt="Fotografía ${indice + 1}"
                        style="
                            width:100%;
                            height:120px;
                            object-fit:cover;
                            border-radius:8px;
                        "
                    >

                </button>

            `;

        }
    );


    html += `

            </div>

        </div>

    `;


    const resultado =
        document.getElementById(
            "resultadoIdentificacion"
        );


    if (resultado) {

        resultado.innerHTML =
            html;

    }


    document
        .querySelectorAll(
            ".foto-galeria-identificacion"
        )
        .forEach(boton => {

            boton.onclick = () => {

                const indice =
                    Number(
                        boton.dataset.indice
                    );

                const foto =
                    galeria[indice];

                if (!foto) {

                    return;

                }


                this.imagenBase64 =
                    foto.imagen;

                this.nombreFoto =
                    "Fotografía de galería " +
                    (indice + 1);

                this.origenFoto =
                    "galeria";

                this.indiceFoto =
                    indice;


                this.mostrarPreview();

            };

        });

},


// ==================================================
// PREVISUALIZACIÓN
// ==================================================

mostrarPreview() {

    const preview =
        document.getElementById(
            "previewIdentificacion"
        );

    const nombre =
        document.getElementById(
            "nombreFotoIdentificacion"
        );


    if (!preview) {

        return;

    }


    preview.innerHTML = `

        <img
            src="${this.imagenBase64}"
            alt="Fotografía para identificar"
            style="
                width:100%;
                max-height:350px;
                object-fit:contain;
                border-radius:10px;
            "
        >

    `;


    if (nombre) {

        nombre.innerHTML =

            "📄 " +
            this.escaparHTML(
                this.nombreFoto
            );

    }

},


// ==================================================
// ANALIZAR
// ==================================================

async analizar() {

    if (!this.imagenBase64) {

        alert(
            "Primero selecciona una fotografía."
        );

        return;

    }


    const input =
        document.getElementById(
            "apiKeyIdentificacion"
        );


    const apiKey =
        input
            ? input.value.trim()
            : "";


    if (!apiKey) {

        alert(
            "Introduce la API Key de Gemini."
        );

        return;

    }


    const boton =
        document.getElementById(
            "btnAnalizarIdentificacion"
        );


    if (boton) {

        boton.disabled = true;

        boton.textContent =
            "🤖 Analizando...";

    }


    try {

        const especies =
            typeof Storage.obtenerTodasEspecies === "function"
                ? Storage.obtenerTodasEspecies()
                : [];


        const prompt = `

Actúa como un experto en identificación de hormigas
(mirmecología).

Analiza cuidadosamente la fotografía proporcionada.

Tu objetivo es identificar la especie más probable.

Ten en cuenta:

- forma general del cuerpo
- tamaño aparente
- coloración
- cabeza
- tórax
- abdomen
- proporciones
- antenas
- patas
- presencia de pelos
- características visibles
- contexto de la fotografía

No inventes características que no puedan observarse.

La especie actual registrada para esta colonia es:

${this.colonia.especie || "No especificada"}

Esta información puede servir como contexto,
pero NO debes asumir que la identificación actual
es correcta.

Especies disponibles en AntKeeper ES:

${especies.join(", ")}

Devuelve exclusivamente un objeto JSON válido con
esta estructura:

{
"especie_probable": "nombre de la especie",
"confianza": 0.0,
"alternativas": [
{
"especie": "nombre",
"probabilidad": 0.0
}
],
"caracteristicas": "características observadas",
"notas": "observaciones y limitaciones"
}

La confianza y las probabilidades deben ser números
entre 0 y 1.

Incluye como máximo dos alternativas.

Si la fotografía no permite identificar la especie
con suficiente seguridad, dilo claramente en notas
y reduce la confianza.

No utilices Markdown.
No escribas explicaciones fuera del JSON.

        `;


        const respuesta =
            await fetch(

                "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=" +
                encodeURIComponent(apiKey),

                {

                    method: "POST",

                    headers: {

                        "Content-Type":
                            "application/json"

                    },

                    body:
                        JSON.stringify({

                            contents: [

                                {

                                    parts: [

                                        {
                                            text:
                                                prompt
                                        },

                                        {

                                            inline_data: {

                                                mime_type:
                                                    this.obtenerMimeType(),

                                                data:
                                                    this.obtenerBase64Puro()

                                            }

                                        }

                                    ]

                                }

                            ],

                            generationConfig: {

                                responseMimeType:
                                    "application/json",

                                responseSchema: {

                                    type: "OBJECT",

                                    properties: {

                                        especie_probable: {

                                            type:
                                                "STRING"

                                        },

                                        confianza: {

                                            type:
                                                "NUMBER"

                                        },

                                        alternativas: {

                                            type:
                                                "ARRAY",

                                            items: {

                                                type:
                                                    "OBJECT",

                                                properties: {

                                                    especie: {

                                                        type:
                                                            "STRING"

                                                    },

                                                    probabilidad: {

                                                        type:
                                                            "NUMBER"

                                                    }

                                                }

                                            }

                                        },

                                        caracteristicas: {

                                            type:
                                                "STRING"

                                        },

                                        notas: {

                                            type:
                                                "STRING"

                                        }

                                    }

                                }

                            }

                        })

                }

            );


        if (!respuesta.ok) {

            let textoError = "";

            try {

                const errorJson =
                    await respuesta.json();

                textoError =
                    errorJson.error?.message ||
                    JSON.stringify(
                        errorJson
                    );

            } catch {

                textoError =
                    await respuesta.text();

            }


            throw new Error(
                textoError ||
                "Error en la respuesta de Gemini."
            );

        }


        const datos =
            await respuesta.json();


        const texto =
            datos.candidates?.[0]?.content?.parts?.[0]?.text;


        if (!texto) {

            throw new Error(
                "Gemini no ha devuelto ningún resultado."
            );

        }


        let resultado;


        try {

            resultado =
                JSON.parse(
                    texto
                );

        } catch (error) {

            console.error(
                "Respuesta Gemini:",
                texto
            );

            throw new Error(
                "La respuesta de Gemini no tiene un formato válido."
            );

        }


        this.ultimoResultado =
            this.normalizarResultado(
                resultado
            );

        this.ultimaIdentificacionGuardada =
            false;


        this.mostrarResultado();


    } catch (error) {

        console.error(
            "Error identificando especie:",
            error
        );


        alert(
            "No se ha podido realizar la identificación.\n\n" +
            error.message
        );

    } finally {

        if (boton) {

            boton.disabled = false;

            boton.textContent =
                "🤖 Identificar especie";

        }

    }

},


// ==================================================
// NORMALIZAR RESULTADO
// ==================================================

normalizarResultado(resultado) {

    const confianza =
        Number(
            resultado?.confianza
        );


    const alternativas =
        Array.isArray(
            resultado?.alternativas
        )
            ? resultado.alternativas
                .slice(0, 2)
                .map(alternativa => ({

                    especie:
                        alternativa?.especie ||
                        "No especificada",

                    probabilidad:
                        Number(
                            alternativa?.probabilidad
                        ) || 0

                }))
            : [];


    return {

        especie_probable:
            resultado?.especie_probable ||
            "No identificada",

        confianza:
            Number.isFinite(confianza)
                ? Math.max(
                    0,
                    Math.min(
                        1,
                        confianza
                    )
                )
                : 0,

        alternativas:
            alternativas,

        caracteristicas:
            resultado?.caracteristicas ||
            "No se han proporcionado características.",

        notas:
            resultado?.notas ||
            ""

    };

},


// ==================================================
// MOSTRAR RESULTADO
// ==================================================

mostrarResultado() {

    const contenedor =
        document.getElementById(
            "resultadoIdentificacion"
        );


    if (
        !contenedor ||
        !this.ultimoResultado
    ) {

        return;

    }


    const resultado =
        this.ultimoResultado;


    const porcentaje =
        Math.round(
            resultado.confianza * 100
        );


    let alternativasHTML = "";


    if (
        resultado.alternativas.length > 0
    ) {

        alternativasHTML = `

            <div style="margin-top:15px;">

                <strong>
                    Otras posibilidades
                </strong>

                <ul>

                    ${resultado.alternativas
                        .map(alternativa => `

                            <li>

                                ${this.escaparHTML(
                                    alternativa.especie
                                )}

                                —
                                ${Math.round(
                                    alternativa.probabilidad * 100
                                )} %

                            </li>

                        `)
                        .join("")}

                </ul>

            </div>

        `;

    }


    contenedor.innerHTML = `

        <div class="tarjeta">

            <h3>
                🔬 Resultado
            </h3>


            <div
                style="
                    font-size:1.25rem;
                    font-weight:bold;
                    margin:10px 0;
                "
            >

                🐜 ${this.escaparHTML(
                    resultado.especie_probable
                )}

            </div>


            <p>

                <strong>
                    Confianza:
                </strong>

                ${porcentaje} %

            </p>


            <p>

                <strong>
                    Características observadas:
                </strong>

            </p>

            <p>

                ${this.escaparHTML(
                    resultado.caracteristicas
                )}

            </p>


            ${alternativasHTML}


            ${
                resultado.notas
                ?

                `

                <div
                    style="
                        margin-top:15px;
                        padding:10px;
                        background:#f5f5f5;
                        border-radius:8px;
                    "
                >

                    <strong>
                        📝 Notas
                    </strong>

                    <p>
                        ${this.escaparHTML(
                            resultado.notas
                        )}
                    </p>

                </div>

                `

                :

                ""

            }


            <button
                class="boton-principal"
                id="btnGuardarIdentificacion"
                style="
                    width:100%;
                    margin-top:15px;
                "
            >

                💾 Guardar identificación

            </button>


            <button
                class="boton-secundario"
                id="btnAplicarEspecie"
                style="
                    width:100%;
                    margin-top:10px;
                "
            >

                ✅ Aplicar esta especie a la colonia

            </button>

        </div>

    `;


    const btnGuardar =
        document.getElementById(
            "btnGuardarIdentificacion"
        );


    if (btnGuardar) {

        btnGuardar.onclick =
            () => this.guardarIdentificacion();

    }


    const btnAplicar =
        document.getElementById(
            "btnAplicarEspecie"
        );


    if (btnAplicar) {

        btnAplicar.onclick =
            () => this.aplicarEspecie();

    }


    this.mostrarHistorial();

},


// ==================================================
// GUARDAR IDENTIFICACIÓN
// ==================================================

guardarIdentificacion() {

    if (!this.ultimoResultado) {

        return;

    }


    if (
        this.ultimaIdentificacionGuardada
    ) {

        alert(
            "Esta identificación ya está guardada."
        );

        return;

    }


    const ahora =
        new Date();


    const fecha =
        String(
            ahora.getDate()
        ).padStart(2, "0") +
        "/" +
        String(
            ahora.getMonth() + 1
        ).padStart(2, "0") +
        "/" +
        ahora.getFullYear();


    const identificacion = {

        id:
            "identificacion-" +
            Date.now(),

        fecha:
            fecha,

        nombreFoto:
            this.nombreFoto || "",

        origenFoto:
            this.origenFoto || "",

        indiceFoto:
            this.indiceFoto,

        resultado:
            this.ultimoResultado

    };


    const guardada =
        Storage.agregarIdentificacionIA(
            this.colonia.id,
            identificacion
        );


    if (!guardada) {

        alert(
            "No se ha podido guardar la identificación."
        );

        return;

    }


    this.ultimaIdentificacionGuardada =
        true;


    const boton =
        document.getElementById(
            "btnGuardarIdentificacion"
        );


    if (boton) {

        boton.disabled = true;

        boton.textContent =
            "✅ Identificación guardada";

    }


    this.mostrarHistorial();

},


// ==================================================
// APLICAR ESPECIE
// ==================================================

aplicarEspecie() {

    if (!this.ultimoResultado) {

        return;

    }


    const especie =
        this.ultimoResultado
            .especie_probable;


    if (
        !especie ||
        especie === "No identificada"
    ) {

        alert(
            "No hay una especie válida para aplicar."
        );

        return;

    }


    const confirmar =
        confirm(

            "¿Quieres establecer \"" +
            especie +
            "\" como especie de esta colonia?"

        );


    if (!confirmar) {

        return;

    }


    // Guardar primero la identificación
    if (
        !this.ultimaIdentificacionGuardada
    ) {

        this.guardarIdentificacion();

    }


    const coloniaActual =
        Storage.obtenerColoniaPorId(
            this.colonia.id
        );


    if (!coloniaActual) {

        alert(
            "No se ha encontrado la colonia."
        );

        return;

    }


    coloniaActual.especie =
        especie;


    Storage.guardar();


    alert(
        "Especie actualizada correctamente."
    );


    mostrarColonia(
        coloniaActual
    );

},


// ==================================================
// HISTORIAL
// ==================================================

mostrarHistorial() {

    const contenedor =
        document.getElementById(
            "historialIdentificaciones"
        );


    if (!contenedor) {

        return;

    }


    const historial =
        typeof Storage.obtenerIdentificacionesIA === "function"
            ? Storage.obtenerIdentificacionesIA(
                this.colonia.id
            )
            : [];


    if (
        !historial ||
        historial.length === 0
    ) {

        contenedor.innerHTML = "";

        return;

    }


    let html = `

        <div class="tarjeta">

            <h3>
                📋 Historial de identificaciones
            </h3>

    `;


    historial
        .slice()
        .reverse()
        .forEach(identificacion => {

            const resultado =
                identificacion.resultado || {};


            const confianza =
                Math.round(
                    (Number(
                        resultado.confianza
                    ) || 0) * 100
                );


            html += `

                <div
                    style="
                        padding:12px 0;
                        border-bottom:1px solid #ddd;
                    "
                >

                    <strong>
                        🐜 ${this.escaparHTML(
                            resultado.especie_probable ||
                            "Sin identificar"
                        )}
                    </strong>

                    <br>

                    <small>
                        ${this.escaparHTML(
                            identificacion.fecha || ""
                        )}
                        ·
                        Confianza ${confianza} %
                    </small>

                </div>

            `;

        });


    html += `

        </div>

    `;


    contenedor.innerHTML =
        html;

},


// ==================================================
// DATOS DE IMAGEN
// ==================================================

obtenerBase64Puro() {

    if (
        !this.imagenBase64
    ) {

        return "";

    }


    const separador =
        this.imagenBase64.indexOf(
            ","
        );


    if (separador === -1) {

        return this.imagenBase64;

    }


    return this.imagenBase64
        .substring(
            separador + 1
        );

},


obtenerMimeType() {

    if (
        !this.imagenBase64
    ) {

        return "image/jpeg";

    }


    const coincidencia =
        this.imagenBase64.match(
            /^data:(image\/[^;]+);base64,/
        );


    if (
        coincidencia &&
        coincidencia[1]
    ) {

        return coincidencia[1];

    }


    return "image/jpeg";

},


// ==================================================
// ESCAPAR HTML
// ==================================================

escaparHTML(texto) {

    return String(
        texto ?? ""
    )
    .replace(
        /&/g,
        "&amp;"
    )
    .replace(
        /</g,
        "&lt;"
    )
    .replace(
        />/g,
        "&gt;"
    )
    .replace(
        /"/g,
        "&quot;"
    )
    .replace(
        /'/g,
        "&#039;"
    );

}

};