const ConteoIA = {

    colonia: null,

    imagenBase64: "",
    nombreFoto: "",
    conteoOriginal: null,

    posiciones: [],

    modo: "marcar",

    imagenCargada: false,


    // ==========================================================
    // INICIAR
    // ==========================================================

    iniciar(colonia){

        this.colonia = colonia;

        this.imagenBase64 = "";
        this.nombreFoto = "";
        this.conteoOriginal = null;
        this.posiciones = [];
        this.modo = "marcar";
        this.imagenCargada = false;

        this.crearInterfaz();

    },


    // ==========================================================
    // INTERFAZ
    // ==========================================================

    crearInterfaz(){

        const app =
            document.getElementById("app");

        if(!app){

            alert("No se encuentra la aplicación.");

            return;

        }


        const nombreColonia =
            this.colonia &&
            this.colonia.nombre
            ?
            this.escape(this.colonia.nombre)
            :
            "Colonia";


        app.innerHTML = `

            <style>

                /* ==========================================
                   BOTONES PEQUEÑOS DEL CONTADOR
                   ========================================== */

                .boton-conteo-pequeno{

                    display:inline-flex;

                    align-items:center;

                    justify-content:center;

                    width:auto;

                    min-width:150px;

                    padding:10px 16px;

                    border:none;

                    border-radius:12px;

                    background:#5A6B3C;

                    color:white;

                    font-size:14px;

                    font-weight:600;

                    cursor:pointer;

                    box-shadow:
                        0 2px 5px rgba(0,0,0,0.15);

                    transition:
                        transform 0.15s ease,
                        opacity 0.15s ease;

                }


                .boton-conteo-pequeno:active{

                    transform:scale(0.97);

                }


                .boton-conteo-pequeno:hover{

                    opacity:0.9;

                }


                /* ==========================================
                   CONTENEDOR DE LA IMAGEN
                   ========================================== */

                #conteoImagenContenedor{

                    position:relative;

                    width:100%;

                    margin-top:15px;

                    display:none;

                }


                #conteoImagen{

                    display:block;

                    width:100%;

                    height:auto;

                    border-radius:10px;

                }


                #conteoCanvas{

                    position:absolute;

                    left:0;

                    top:0;

                    width:100%;

                    height:100%;

                    touch-action:none;

                }

            </style>


            <!-- ==========================================
                 CABECERA
                 ========================================== -->

            <section class="tarjeta">

                <h2>
                    🔢 Contador de hormigas
                </h2>

                <p>

                    🐜 Colonia:
                    <strong>
                        ${nombreColonia}
                    </strong>

                </p>


                <button
                    id="btnVolverConteo"
                    class="boton-conteo-pequeno"
                >

                    ← Volver a la colonia

                </button>

            </section>


            <!-- ==========================================
                 API GEMINI
                 ========================================== -->

            <section class="tarjeta">

                <h3>
                    🔑 API de Gemini
                </h3>


                <input
                    type="password"
                    id="conteoApiKey"
                    placeholder="Introduce tu API Key de Gemini"
                    style="
                        width:100%;
                        box-sizing:border-box;
                        padding:12px;
                        margin-bottom:10px;
                    "
                >


                <p
                    style="
                        font-size:12px;
                        color:#777;
                    "
                >

                    La clave se utiliza únicamente
                    para realizar el análisis de esta
                    imagen.

                </p>

            </section>


            <!-- ==========================================
                 FOTOGRAFÍA
                 ========================================== -->

            <section class="tarjeta">

                <h3>
                    📷 Fotografía
                </h3>


                <input
                    type="file"
                    id="conteoFoto"
                    accept="image/*"
                >


                <div
                    id="conteoImagenContenedor"
                >

                    <img
                        id="conteoImagen"
                    >


                    <canvas
                        id="conteoCanvas"
                    ></canvas>

                </div>

            </section>


            <!-- ==========================================
                 FORMA DE CONTEO
                 ========================================== -->

            <section class="tarjeta">

                <h3>
                    🔢 Forma de conteo
                </h3>


                <label
                    style="
                        display:block;
                        margin:12px 0;
                    "
                >

                    <input
                        type="radio"
                        name="modoConteo"
                        value="marcar"
                        checked
                    >

                    Sí, marcar y numerar las hormigas

                </label>


                <label
                    style="
                        display:block;
                        margin:12px 0;
                    "
                >

                    <input
                        type="radio"
                        name="modoConteo"
                        value="contar"
                    >

                    No, solo contar y clasificar

                </label>


                <label
                    style="
                        display:block;
                        margin:12px 0;
                    "
                >

                    <input
                        type="radio"
                        name="modoConteo"
                        value="ia"
                    >

                    Que la IA decida

                </label>


                <div
                    style="
                        padding:10px;
                        background:#f5f5f5;
                        border-radius:8px;
                        font-size:13px;
                    "
                >

                    💡 Si las hormigas están muy juntas,
                    puedes elegir no numerarlas.

                </div>

            </section>


            <!-- ==========================================
                 ANALIZAR
                 ========================================== -->

            <section class="tarjeta">

                <button
                    id="btnAnalizarConteo"
                    class="boton-conteo-pequeno"
                >

                    🤖 Analizar fotografía

                </button>


                <div
                    id="estadoConteo"
                    style="
                        margin-top:12px;
                    "
                ></div>

            </section>


            <!-- ==========================================
                 RESULTADO
                 ========================================== -->

            <section
                id="resultadoConteo"
                class="tarjeta"
                style="
                    display:none;
                "
            ></section>


            <!-- ==========================================
                 CONTEOS GUARDADOS
                 ========================================== -->

            <section
                id="guardadosConteo"
                class="tarjeta"
                style="
                    display:none;
                "
            ></section>

        `;


        this.configurarEventos();

    },


    // ==========================================================
    // EVENTOS
    // ==========================================================

    configurarEventos(){

        const botonVolver =
            document.getElementById(
                "btnVolverConteo"
            );


        if(botonVolver){

            botonVolver.onclick = ()=>{

                if(
                    this.colonia &&
                    typeof mostrarColonia ===
                    "function"
                ){

                    const coloniaActual =
                        Storage.obtenerColoniaPorId(
                            this.colonia.id
                        );


                    mostrarColonia(
                        coloniaActual
                    );

                }

            };

        }


        const inputFoto =
            document.getElementById(
                "conteoFoto"
            );


        if(inputFoto){

            inputFoto.onchange =
                evento => {

                    this.cargarImagen(
                        evento
                    );

                };

        }


        document
        .querySelectorAll(
            'input[name="modoConteo"]'
        )
        .forEach(radio=>{

            radio.addEventListener(
                "change",
                ()=>{

                    this.modo =
                        radio.value;


                    this.dibujarMarcadores();

                }
            );

        });


        const botonAnalizar =
            document.getElementById(
                "btnAnalizarConteo"
            );


        if(botonAnalizar){

            botonAnalizar.onclick =
                ()=>{

                    this.analizar();

                };

        }


        window.addEventListener(
            "resize",
            ()=>{
                this.ajustarCanvas();
            }
        );

    },


    // ==========================================================
    // CARGAR IMAGEN
    // ==========================================================

    cargarImagen(evento){

        const archivo =
            evento.target.files[0];

        if(!archivo){

            return;

        }


        this.nombreFoto =
            archivo.name;


        const lector =
            new FileReader();


        lector.onload = e => {

            const resultado =
                e.target.result;


            this.imagenBase64 =
                resultado;


            const imagen =
                document.getElementById(
                    "conteoImagen"
                );


            const contenedor =
                document.getElementById(
                    "conteoImagenContenedor"
                );


            if(!imagen || !contenedor){

                return;

            }


            imagen.onload = ()=>{

                this.imagenCargada =
                    true;


                contenedor.style.display =
                    "block";


                this.ajustarCanvas();


                this.dibujarMarcadores();

            };


            imagen.src =
                resultado;

        };


        lector.readAsDataURL(
            archivo
        );

    },


    // ==========================================================
    // AJUSTAR CANVAS
    // ==========================================================

    ajustarCanvas(){

        const imagen =
            document.getElementById(
                "conteoImagen"
            );


        const canvas =
            document.getElementById(
                "conteoCanvas"
            );


        if(
            !imagen ||
            !canvas ||
            !this.imagenCargada
        ){

            return;

        }


        const rect =
            imagen.getBoundingClientRect();


        if(
            rect.width <= 0 ||
            rect.height <= 0
        ){

            return;

        }


        const ratio =
            window.devicePixelRatio || 1;


        canvas.width =
            rect.width * ratio;


        canvas.height =
            rect.height * ratio;


        canvas.style.width =
            rect.width + "px";


        canvas.style.height =
            rect.height + "px";


        const ctx =
            canvas.getContext("2d");


        ctx.setTransform(
            ratio,
            0,
            0,
            ratio,
            0,
            0
        );


        this.dibujarMarcadores();

    },


    // ==========================================================
    // DIBUJAR MARCADORES
    // ==========================================================

    dibujarMarcadores(){

        const canvas =
            document.getElementById(
                "conteoCanvas"
            );


        const imagen =
            document.getElementById(
                "conteoImagen"
            );


        if(
            !canvas ||
            !imagen ||
            !this.imagenCargada
        ){

            return;

        }


        const ctx =
            canvas.getContext("2d");


        const rect =
            imagen.getBoundingClientRect();


        ctx.clearRect(
            0,
            0,
            rect.width,
            rect.height
        );


        if(this.modo === "contar"){

            return;

        }


        this.posiciones.forEach(
            posicion=>{

                const x =
                    posicion.x /
                    100 *
                    rect.width;


                const y =
                    posicion.y /
                    100 *
                    rect.height;


                ctx.beginPath();


                ctx.arc(
                    x,
                    y,
                    16,
                    0,
                    Math.PI * 2
                );


                ctx.strokeStyle =
                    "#ff0000";


                ctx.lineWidth =
                    3;


                ctx.stroke();


                ctx.fillStyle =
                    "#ff0000";


                ctx.font =
                    "bold 14px Arial";


                ctx.textAlign =
                    "center";


                ctx.textBaseline =
                    "middle";


                ctx.fillText(
                    posicion.numero,
                    x,
                    y
                );

            }
        );

    },


    // ==========================================================
    // ANALIZAR
    // ==========================================================

    async analizar(){

        if(!this.imagenBase64){

            alert(
                "Primero selecciona una fotografía."
            );

            return;

        }


        const campoApi =
            document.getElementById(
                "conteoApiKey"
            );


        const clave =
            campoApi
            ?
            campoApi.value.trim()
            :
            "";


        if(!clave){

            alert(
                "Introduce tu API Key de Gemini."
            );

            return;

        }


        this.estado(
            "🤖 Analizando la fotografía..."
        );


        try{

            const base64 =
                this.imagenBase64
                .split(",")[1];


            const mime =
                this.obtenerMime();


            let instrucciones = `

Eres un experto en identificación y conteo
de hormigas.

Analiza cuidadosamente la fotografía.

Cuenta todas las hormigas visibles.

Clasifica, cuando sea posible, en:

- reinas
- obreras
- soldados
- machos
- aladas

No inventes hormigas que no sean visibles.

Si una hormiga no puede clasificarse con seguridad,
utiliza la categoría más probable.

Devuelve exclusivamente el JSON solicitado.

`;


            const usarMarcadores =
                this.modo !== "contar";


            if(usarMarcadores){

                instrucciones += `

Además proporciona una posición aproximada
para cada hormiga visible.

Las coordenadas deben estar expresadas
como porcentaje de la imagen:

x = 0 a 100
y = 0 a 100

Cada posición debe corresponder
a una hormiga visible.

Si varias hormigas están juntas,
intenta localizar el centro de cada una.

`;

            }else{

                instrucciones += `

NO proporciones posiciones.

Solo realiza el conteo y clasificación.

`;

            }


            // ==================================================
            // ESQUEMA DE RESPUESTA
            // ==================================================

            const esquema = {

                type:"OBJECT",

                properties:{

                    total:{
                        type:"INTEGER"
                    },


                    reinas:{
                        type:"INTEGER"
                    },


                    obreras:{
                        type:"INTEGER"
                    },


                    soldados:{
                        type:"INTEGER"
                    },


                    machos:{
                        type:"INTEGER"
                    },


                    aladas:{
                        type:"INTEGER"
                    },


                    confianza:{
                        type:"NUMBER"
                    },


                    numeracion_recomendada:{
                        type:"BOOLEAN"
                    },


                    observaciones:{
                        type:"STRING"
                    },


                    posiciones:{

                        type:"ARRAY",

                        items:{

                            type:"OBJECT",

                            properties:{

                                numero:{
                                    type:"INTEGER"
                                },


                                x:{
                                    type:"NUMBER"
                                },


                                y:{
                                    type:"NUMBER"
                                },


                                tipo:{
                                    type:"STRING"
                                }

                            },


                            required:[

                                "numero",
                                "x",
                                "y",
                                "tipo"

                            ]

                        }

                    }

                },


                required:[

                    "total",
                    "reinas",
                    "obreras",
                    "soldados",
                    "machos",
                    "aladas",
                    "confianza",
                    "numeracion_recomendada",
                    "observaciones",
                    "posiciones"

                ]

            };


            // ==================================================
            // GEMINI
            // ==================================================

            const url =
                "https://generativelanguage.googleapis.com/v1beta/models/" +
                "gemini-3.6-flash:generateContent?key=" +
                encodeURIComponent(clave);


            const respuesta =
                await fetch(
                    url,
                    {

                        method:"POST",

                        headers:{

                            "Content-Type":
                                "application/json"

                        },


                        body:JSON.stringify({

                            contents:[

                                {

                                    parts:[

                                        {

                                            text:
                                                instrucciones

                                        },


                                        {

                                            inline_data:{

                                                mime_type:
                                                    mime,

                                                data:
                                                    base64

                                            }

                                        }

                                    ]

                                }

                            ],


                            generationConfig:{

                                response_mime_type:
                                    "application/json",

                                response_schema:
                                    esquema

                            }

                        })

                    }
                );


            const datos =
                await respuesta.json();


            if(!respuesta.ok){

                throw new Error(

                    datos?.error?.message ||

                    "Error al consultar Gemini."

                );

            }


            const texto =
                datos
                ?.candidates?.[0]
                ?.content?.parts?.[0]
                ?.text;


            if(!texto){

                throw new Error(
                    "Gemini no devolvió ningún resultado."
                );

            }


            let conteo;


            try{

                conteo =
                    JSON.parse(texto);

            }catch(e){

                throw new Error(
                    "La respuesta de Gemini no tiene un formato JSON válido."
                );

            }


            this.conteoOriginal =
                conteo;


            // ==================================================
            // POSICIONES IA
            // ==================================================

            if(
                usarMarcadores &&
                Array.isArray(
                    conteo.posiciones
                )
            ){

                this.posiciones =
                    conteo.posiciones

                    .filter(
                        posicion =>

                            typeof posicion.x ===
                            "number" &&

                            typeof posicion.y ===
                            "number"

                    )

                    .map(
                        (posicion, indice)=>({

                            numero:
                                indice + 1,


                            x:
                                Math.max(
                                    0,
                                    Math.min(
                                        100,
                                        posicion.x
                                    )
                                ),


                            y:
                                Math.max(
                                    0,
                                    Math.min(
                                        100,
                                        posicion.y
                                    )
                                ),


                            tipo:
                                posicion.tipo ||
                                "desconocida"

                        })
                    );

            }else{

                this.posiciones = [];

            }


            // ==================================================
            // DECISIÓN DE LA IA
            // ==================================================

            if(
                this.modo === "ia" &&
                conteo.numeracion_recomendada === false
            ){

                this.posiciones = [];

            }


            this.mostrarResultado(
                conteo,
                this.posiciones.length > 0
            );


            this.estado(
                "✅ Análisis completado."
            );


        }catch(error){

            console.error(
                "ConteoIA:",
                error
            );


            this.error(
                error.message ||
                "No se pudo analizar la fotografía."
            );

        }

    },


    // ==========================================================
    // MOSTRAR RESULTADO
    // ==========================================================

    mostrarResultado(
        conteo,
        usarMarcadores
    ){

        const contenedor =
            document.getElementById(
                "resultadoConteo"
            );


        if(!contenedor){

            return;

        }


        contenedor.style.display =
            "block";


        const totalFinal =
            usarMarcadores
            ?
            this.posiciones.length
            :
            Number(conteo.total) || 0;


        contenedor.innerHTML = `

            <h3>
                📊 Resultado
            </h3>


            <div
                style="
                    font-size:28px;
                    font-weight:bold;
                    margin:10px 0;
                "
            >

                🐜

                <span id="conteoTotalFinal">
                    ${totalFinal}
                </span>

                hormigas

            </div>


            <p>

                👑 Reinas:

                <strong>
                    ${Number(conteo.reinas) || 0}
                </strong>

            </p>


            <p>

                🐜 Obreras:

                <strong>
                    ${Number(conteo.obreras) || 0}
                </strong>

            </p>


            <p>

                🛡️ Soldados:

                <strong>
                    ${Number(conteo.soldados) || 0}
                </strong>

            </p>


            <p>

                ♂️ Machos:

                <strong>
                    ${Number(conteo.machos) || 0}
                </strong>

            </p>


            <p>

                🪽 Aladas:

                <strong>
                    ${Number(conteo.aladas) || 0}
                </strong>

            </p>


            <p>

                🎯 Confianza:

                <strong>
                    ${conteo.confianza ?? "--"}
                </strong>

            </p>


            <p>

                💬

                ${
                    this.escape(
                        conteo.observaciones ||
                        "Sin observaciones."
                    )
                }

            </p>


            ${
                usarMarcadores

                ?

                `

                    <div
                        style="
                            padding:10px;
                            background:#fff3cd;
                            border-radius:8px;
                            margin:12px 0;
                        "
                    >

                        👆 Puedes tocar un marcador
                        para eliminarlo.

                        <br><br>

                        También puedes tocar una hormiga
                        que no tenga marcador para añadirla.

                    </div>

                `

                :

                `

                    <div
                        style="
                            padding:10px;
                            background:#f5f5f5;
                            border-radius:8px;
                            margin:12px 0;
                        "
                    >

                        ℹ️ Este conteo no utiliza
                        marcadores individuales.

                    </div>

                `

            }


            <button
                id="btnGuardarConteo"
                class="boton-conteo-pequeno"
            >

                💾 Guardar conteo en esta colonia

            </button>


            <button
                id="btnMostrarConteosGuardados"
                class="boton-conteo-pequeno"
                style="
                    margin-top:8px;
                "
            >

                📚 Ver conteos guardados

            </button>

        `;


        this.configurarCanvas();


        // ======================================================
        // TOQUES SOBRE LA IMAGEN
        // ======================================================

        if(usarMarcadores){

            const canvas =
                document.getElementById(
                    "conteoCanvas"
                );


            if(canvas){

                this.configurarCanvas();


                canvas.onpointerup =
                    evento => {

                        this.gestionarToqueCanvas(
                            evento
                        );

                    };

            }

        }


        // ======================================================
        // GUARDAR
        // ======================================================

        const guardar =
            document.getElementById(
                "btnGuardarConteo"
            );


        if(guardar){

            guardar.onclick =
                ()=>{

                    this.guardar();

                };

        }


        // ======================================================
        // MOSTRAR GUARDADOS
        // ======================================================

        const mostrar =
            document.getElementById(
                "btnMostrarConteosGuardados"
            );


        if(mostrar){

            mostrar.onclick =
                ()=>{

                    this.mostrarGuardados();

                };

        }

    },


    // ==========================================================
    // CONFIGURAR CANVAS
    // ==========================================================

    configurarCanvas(){

        const canvas =
            document.getElementById(
                "conteoCanvas"
            );


        const imagen =
            document.getElementById(
                "conteoImagen"
            );


        if(
            !canvas ||
            !imagen
        ){

            return;

        }


        canvas.width =
            imagen.clientWidth;


        canvas.height =
            imagen.clientHeight;


        canvas.style.width =
            imagen.clientWidth +
            "px";


        canvas.style.height =
            imagen.clientHeight +
            "px";


        this.dibujarMarcadores();

    },


    // ==========================================================
    // GESTIONAR TOQUE
    // ==========================================================

    gestionarToqueCanvas(evento){

        if(
            this.modo === "contar"
        ){

            return;

        }


        const canvas =
            document.getElementById(
                "conteoCanvas"
            );


        const imagen =
            document.getElementById(
                "conteoImagen"
            );


        if(
            !canvas ||
            !imagen
        ){

            return;

        }


        const rect =
            canvas.getBoundingClientRect();


        const x =
            evento.clientX -
            rect.left;


        const y =
            evento.clientY -
            rect.top;


        const porcentajeX =
            x /
            rect.width *
            100;


        const porcentajeY =
            y /
            rect.height *
            100;


        let indiceCercano =
            -1;


        let distanciaMinima =
            Infinity;


        // ======================================================
        // BUSCAR MARCADOR CERCANO
        // ======================================================

        this.posiciones.forEach(
            (posicion, indice)=>{

                const px =
                    posicion.x /
                    100 *
                    rect.width;


                const py =
                    posicion.y /
                    100 *
                    rect.height;


                const distancia =
                    Math.sqrt(

                        Math.pow(
                            px - x,
                            2
                        )

                        +

                        Math.pow(
                            py - y,
                            2
                        )

                    );


                if(
                    distancia <
                    distanciaMinima
                ){

                    distanciaMinima =
                        distancia;


                    indiceCercano =
                        indice;

                }

            }
        );


        // ======================================================
        // ELIMINAR MARCADOR
        // ======================================================

        if(
            indiceCercano >= 0 &&
            distanciaMinima <= 30
        ){

            this.posiciones.splice(
                indiceCercano,
                1
            );


            this.renumerar();


            this.dibujarMarcadores();


            this.actualizarResultado();


            return;

        }


        // ======================================================
        // AÑADIR MARCADOR MANUAL
        // ======================================================

        this.posiciones.push({

            numero:
                this.posiciones.length + 1,


            x:
                Math.max(
                    0,
                    Math.min(
                        100,
                        porcentajeX
                    )
                ),


            y:
                Math.max(
                    0,
                    Math.min(
                        100,
                        porcentajeY
                    )
                ),


            tipo:
                "manual"

        });


        this.renumerar();


        this.dibujarMarcadores();


        this.actualizarResultado();

    },


    // ==========================================================
    // RENUMERAR
    // ==========================================================

    renumerar(){

        this.posiciones.forEach(
            (posicion, indice)=>{

                posicion.numero =
                    indice + 1;

            }
        );

    },


    // ==========================================================
    // ACTUALIZAR RESULTADO
    // ==========================================================

    actualizarResultado(){

        const elemento =
            document.getElementById(
                "conteoTotalFinal"
            );


        if(elemento){

            elemento.textContent =
                this.posiciones.length;

        }

    },


    // ==========================================================
    // GUARDAR
    // ==========================================================

    guardar(){

        if(!this.colonia){

            alert(
                "No hay ninguna colonia seleccionada."
            );

            return;

        }


        if(!this.conteoOriginal){

            alert(
                "Primero debes realizar un análisis."
            );

            return;

        }


        const coloniaActual =
            Storage.obtenerColoniaPorId(
                this.colonia.id
            );


        if(!coloniaActual){

            alert(
                "No se encuentra la colonia."
            );

            return;

        }


        if(
            !Array.isArray(
                coloniaActual.conteos
            )
        ){

            coloniaActual.conteos = [];

        }


        const usarMarcadores =
            this.posiciones.length > 0;


        const totalFinal =
            usarMarcadores
            ?
            this.posiciones.length
            :
            Number(
                this.conteoOriginal.total
            ) || 0;


        const registro = {

            id:
                "conteo-" +
                Date.now(),


            fecha:
                new Date().toISOString(),


            fechaLocal:
                new Date().toLocaleDateString(
                    "es-ES"
                ),


            horaLocal:
                new Date().toLocaleTimeString(
                    "es-ES"
                ),


            foto:
                this.nombreFoto,


            modo:
                this.modo,


            totalIA:
                Number(
                    this.conteoOriginal.total
                ) || 0,


            totalFinal:
                totalFinal,


            reinas:
                Number(
                    this.conteoOriginal.reinas
                ) || 0,


            obreras:
                Number(
                    this.conteoOriginal.obreras
                ) || 0,


            soldados:
                Number(
                    this.conteoOriginal.soldados
                ) || 0,


            machos:
                Number(
                    this.conteoOriginal.machos
                ) || 0,


            aladas:
                Number(
                    this.conteoOriginal.aladas
                ) || 0,


            confianza:
                this.conteoOriginal.confianza,


            observaciones:
                this.conteoOriginal.observaciones ||
                "",


            posiciones:
                JSON.parse(
                    JSON.stringify(
                        this.posiciones
                    )
                )

        };


        coloniaActual.conteos.push(
            registro
        );


        // ======================================================
        // GUARDAR MEDIANTE STORAGE
        // ======================================================

        if(
            typeof Storage.guardarColonia ===
            "function"
        ){

            Storage.guardarColonia(
                coloniaActual
            );

        }else{

            // --------------------------------------------------
            // COMPATIBILIDAD CON STORAGE ACTUAL
            // --------------------------------------------------

            const clave =
                Storage.clave ||
                "antkeeper_datos";


            const datos =
                JSON.parse(
                    localStorage.getItem(
                        clave
                    )
                ) || {

                    colonias: [],

                    especiesPersonalizadas: []

                };


            if(
                !Array.isArray(
                    datos.colonias
                )
            ){

                datos.colonias = [];

            }


            const indice =
                datos.colonias.findIndex(
                    c =>
                        c.id ===
                        coloniaActual.id
                );


            if(indice >= 0){

                datos.colonias[indice] =
                    coloniaActual;

            }else{

                datos.colonias.push(
                    coloniaActual
                );

            }


            localStorage.setItem(
                clave,
                JSON.stringify(datos)
            );

        }


        // ======================================================
        // ACTUALIZAR REFERENCIA
        // ======================================================

        this.colonia =
            Storage.obtenerColoniaPorId(
                coloniaActual.id
            );


        this.estado(
            "✅ Conteo guardado correctamente en la colonia."
        );


        alert(
            "✅ Conteo guardado en " +
            coloniaActual.nombre
        );

    },


    // ==========================================================
    // MOSTRAR CONTEOS GUARDADOS
    // ==========================================================

    mostrarGuardados(){

        const contenedor =
            document.getElementById(
                "guardadosConteo"
            );


        if(!contenedor){

            return;

        }


        const coloniaActual =
            Storage.obtenerColoniaPorId(
                this.colonia.id
            );


        if(
            !coloniaActual ||
            !Array.isArray(
                coloniaActual.conteos
            ) ||
            coloniaActual.conteos.length === 0
        ){

            contenedor.style.display =
                "block";


            contenedor.innerHTML = `

                <h3>
                    📚 Conteos guardados
                </h3>


                <p>

                    No hay conteos guardados
                    para esta colonia.

                </p>

            `;


            return;

        }


        contenedor.style.display =
            "block";


        contenedor.innerHTML = `

            <h3>
                📚 Conteos guardados
            </h3>


            ${
                [...coloniaActual.conteos]
                .reverse()
                .map(conteo=>`

                    <article
                        style="
                            padding:10px;
                            margin-bottom:10px;
                            border:1px solid #ddd;
                            border-radius:8px;
                        "
                    >

                        <strong>

                            🐜
                            ${conteo.totalFinal}
                            hormigas

                        </strong>


                        <p>

                            📅

                            ${
                                conteo.fechaLocal ||
                                conteo.fecha ||
                                "--"
                            }

                        </p>


                        <p>

                            👑 Reinas:
                            ${conteo.reinas}

                            ·

                            🐜 Obreras:
                            ${conteo.obreras}

                        </p>


                        <p>

                            🛡️ Soldados:
                            ${conteo.soldados}

                            ·

                            ♂️ Machos:
                            ${conteo.machos}

                        </p>


                        <p>

                            🪽 Aladas:
                            ${conteo.aladas}

                        </p>


                        <p>

                            📷

                            ${
                                this.escape(
                                    conteo.foto ||
                                    "Sin fotografía"
                                )
                            }

                        </p>

                    </article>

                `)
                .join("")

            }

        `;

    },


    // ==========================================================
    // MIME
    // ==========================================================

    obtenerMime(){

        if(
            this.imagenBase64 &&
            this.imagenBase64.startsWith(
                "data:"
            )
        ){

            const resultado =
                this.imagenBase64.match(
                    /^data:([^;]+);/
                );


            if(resultado){

                return resultado[1];

            }

        }


        return "image/jpeg";

    },


    // ==========================================================
    // ESTADO
    // ==========================================================

    estado(texto){

        const elemento =
            document.getElementById(
                "estadoConteo"
            );


        if(elemento){

            elemento.innerHTML =
                `<p>${this.escape(texto)}</p>`;

        }

    },


    // ==========================================================
    // ERROR
    // ==========================================================

    error(texto){

        const elemento =
            document.getElementById(
                "estadoConteo"
            );


        if(elemento){

            elemento.innerHTML = `

                <p
                    style="
                        color:#c62828;
                        font-weight:bold;
                    "
                >

                    ❌
                    ${this.escape(texto)}

                </p>

            `;

        }

    },


    // ==========================================================
    // ESCAPAR TEXTO
    // ==========================================================

    escape(texto){

        return String(texto)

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