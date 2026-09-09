window.mostrarColonia = function(colonia){

    if(!colonia){

        alert("No se encuentra la colonia");
        return;

    }


    Storage.guardarUltimaPantalla(
        "colonia",
        colonia.id
    );


    const avisosColonia =
        Storage.obtenerAvisosColonia(colonia.id);


    // ==========================================================
    // DIARIO
    // ==========================================================

    function contenidoDiario(){

        if(
            !colonia.diario ||
            colonia.diario.length === 0
        ){

            return "<p>No hay anotaciones.</p>";

        }


        return [...colonia.diario]

        .map((entrada, indice)=>({

            entrada,
            indice

        }))

        .sort((a,b)=>{

            const [diaA, mesA, anioA] =
                a.entrada.fecha.split("/");

            const [diaB, mesB, anioB] =
                b.entrada.fecha.split("/");


            const fechaA =
                new Date(
                    anioA,
                    mesA - 1,
                    diaA
                );


            const fechaB =
                new Date(
                    anioB,
                    mesB - 1,
                    diaB
                );


            if(fechaB - fechaA !== 0){

                return fechaB - fechaA;

            }


            return b.indice - a.indice;

        })

        .map(({entrada})=>`

            <article>

                <strong>
                    ${entrada.fecha}
                </strong>

                <h4>
                    ${entrada.titulo}
                </h4>

                <p>
                    ${entrada.texto}
                </p>

            </article>

            <hr>

        `)

        .join("");

    }


    // ==========================================================
    // ALIMENTACIÓN
    // ==========================================================

    function contenidoAlimentacion(){

        return `

            <p>

                Última:

                ${
                    colonia.alimentacion &&
                    colonia.alimentacion.ultima
                    ?
                    colonia.alimentacion.ultima
                    :
                    "--"
                }

            </p>


            <p>

                ${
                    colonia.alimentacion &&
                    colonia.alimentacion.alimento
                    ?
                    colonia.alimentacion.alimento
                    :
                    "Sin datos"
                }

            </p>

        `;

    }


    // ==========================================================
    // PARÁMETROS
    // ==========================================================

    function contenidoParametros(){

        return `

            <p>

                🌡

                ${
                    colonia.parametros &&
                    colonia.parametros.temperatura
                    ?
                    colonia.parametros.temperatura
                    :
                    "--"
                }

            </p>


            <p>

                💧

                ${
                    colonia.parametros &&
                    colonia.parametros.humedad
                    ?
                    colonia.parametros.humedad
                    :
                    "--"
                }

            </p>

        `;

    }


    // ==========================================================
    // AVISOS
    // ==========================================================

    function contenidoAvisos(){

        if(avisosColonia.length === 0){

            return "<p>🟢 Sin avisos.</p>";

        }


        const items =
            avisosColonia

            .map(aviso=>`

                <p
                    class="aviso-colonia-item"
                    data-tipo="${aviso.tipo}"
                    data-indice="${
                        aviso.indice !== undefined
                        ?
                        aviso.indice
                        :
                        ""
                    }"
                    style="
                        cursor:pointer;
                        text-decoration:underline;
                    "
                >

                    ${aviso.nivel}
                    ${aviso.texto}

                </p>

            `)

            .join("");


        return items +

        `

            <p
                style="
                    font-size:12px;
                    color:#777;
                "
            >

                Toca un aviso para resolverlo.

            </p>

        `;

    }


    // ==========================================================
    // GALERÍA
    // ==========================================================

    function contenidoGaleria(){

        return `

            <p
                style="
                    font-size:12px;
                    color:#777;
                "
            >

                Toca una foto para ponerla como portada.

            </p>


            <div
                style="
                    display:grid;
                    grid-template-columns:repeat(3,1fr);
                    gap:8px;
                "
            >

                ${
                    (
                        !colonia.foto.galeria ||
                        colonia.foto.galeria.length === 0
                    )

                    ?

                    `

                        <img
                            src="${colonia.foto.portada}"
                            style="
                                grid-column:1/-1;
                                width:100%;
                                border-radius:8px;
                            "
                        >

                    `

                    :

                    colonia.foto.galeria

                    .map((foto,indice)=>`

                        <img
                            src="${foto.imagen}"
                            data-indice="${indice}"
                            class="foto-galeria"
                            style="
                                width:100%;
                                border-radius:8px;
                                cursor:pointer;
                            "
                        >

                    `)

                    .join("")

                }

            </div>

        `;

    }


    // ==========================================================
    // EVOLUCIÓN
    // ==========================================================

    function contenidoEvolucion(){

        return typeof generarGraficaEvolucion === "function"

            ?

            generarGraficaEvolucion(
                colonia.revisiones
            )

            :

            "<p>Gráfica no disponible.</p>";

    }


    // ==========================================================
    // IDENTIFICACIÓN
    // ==========================================================

    function contenidoIdentificacion(){

        if(
            typeof generarPanelIdentificacion ===
            "function"
        ){

            return generarPanelIdentificacion(
                colonia
            );

        }


        return `

            <p>

                🔬 Próximamente: identificar la especie
                a partir de una foto con IA.

            </p>

        `;

    }


    // ==========================================================
    // SECCIONES DESPLEGABLES
    // ==========================================================

    const secciones = {

        diario: {

            icono:"📝",

            etiqueta:"Diario",

            generar:contenidoDiario

        },


        alimentacion: {

            icono:"🍽",

            etiqueta:"Alimentación",

            generar:contenidoAlimentacion

        },


        parametros: {

            icono:"🌡",

            etiqueta:"Parámetros",

            generar:contenidoParametros

        },


        avisos: {

            icono:"🚨",

            etiqueta:
                "Avisos (" +
                avisosColonia.length +
                ")",

            generar:contenidoAvisos

        },


        galeria: {

            icono:"📷",

            etiqueta:
                "Galería (" +
                (
                    colonia.foto.galeria
                    ?
                    colonia.foto.galeria.length
                    :
                    0
                ) +
                ")",

            generar:contenidoGaleria

        },


        evolucion: {

            icono:"📈",

            etiqueta:"Evolución",

            generar:contenidoEvolucion

        },


        identificacion: {

            icono:"🔬",

            etiqueta:"Identificación de especies",

            generar:contenidoIdentificacion

        }

    };


    // ==========================================================
    // INTERFAZ PRINCIPAL
    // ==========================================================

    document.getElementById("app").innerHTML = `

        <section
            class="tarjeta cabecera-colonia"
        >

            <img
                src="${colonia.foto.portada}"
                class="foto-colonia"
            >


            <div class="info-colonia">

                <h2>

                    🐜 ${colonia.nombre}

                </h2>


                <p>

                    <strong>

                        ${
                            colonia.archivada
                            ?
                            "📦 Colonia archivada"
                            :
                            "🟢 Colonia activa"
                        }

                    </strong>

                </p>


                <p>

                    <strong>
                        ${colonia.reina.estado}
                    </strong>

                </p>


                <p>

                    🧬 ${colonia.especie}

                </p>


                <p>

                    📅 Captura:
                    ${colonia.reina.fechaCaptura}

                </p>

            </div>

        </section>


        <!-- ==================================================
             ESTADO ACTUAL
             ================================================== -->

        <section class="tarjeta">

            <h2>
                📊 Estado actual
            </h2>


            <div class="resumen-datos">

                <div class="widget-resumen">

                    <strong>
                        ${colonia.poblacion.huevos}
                    </strong>

                    🥚 Huevos

                </div>


                <div class="widget-resumen">

                    <strong>
                        ${colonia.poblacion.larvas}
                    </strong>

                    🐛 Larvas

                </div>


                <div class="widget-resumen">

                    <strong>
                        ${colonia.poblacion.pupas}
                    </strong>

                    🟤 Pupas

                </div>


                <div class="widget-resumen">

                    <strong>
                        ${colonia.poblacion.obreras}
                    </strong>

                    🐜 Obreras

                </div>

            </div>

        </section>


        <!-- ==================================================
             ACCIONES
             ================================================== -->

        <section class="tarjeta">

            <h2>
                ⚡ Acciones
            </h2>


            <div class="acciones-grid">


                <button
                    id="btnRevision"
                    class="boton-accion"
                >

                    <span class="icono-accion">
                        🔍
                    </span>

                    <span class="etiqueta-accion">
                        Revisión
                    </span>

                </button>


                <button
                    id="btnAlimentacion"
                    class="boton-accion"
                >

                    <span class="icono-accion">
                        🍽
                    </span>

                    <span class="etiqueta-accion">
                        Alimentación
                    </span>

                </button>


                <button
                    id="btnConfiguracion"
                    class="boton-accion"
                >

                    <span class="icono-accion">
                        ⚙️
                    </span>

                    <span class="etiqueta-accion">
                        Configurar avisos
                    </span>

                </button>


                <button
                    id="btnFoto"
                    class="boton-accion"
                >

                    <span class="icono-accion">
                        📷
                    </span>

                    <span class="etiqueta-accion">
                        Fotos
                    </span>

                </button>


                <input
                    type="file"
                    id="inputFoto"
                    accept="image/*"
                    hidden
                >


                <button
                    id="btnNuevoDiario"
                    class="boton-accion"
                >

                    <span class="icono-accion">
                        📝
                    </span>

                    <span class="etiqueta-accion">
                        Diario
                    </span>

                </button>


                <button
                    id="btnModificar"
                    class="boton-accion"
                >

                    <span class="icono-accion">
                        ✏️
                    </span>

                    <span class="etiqueta-accion">
                        Modificar
                    </span>

                </button>


                <button
                    id="btnArchivar"
                    class="boton-accion"
                    style="
                        background:#E8791E;
                        color:white;
                    "
                >

                    <span class="icono-accion">

                        ${
                            colonia.archivada
                            ?
                            "♻️"
                            :
                            "📦"
                        }

                    </span>


                    <span class="etiqueta-accion">

                        ${
                            colonia.archivada
                            ?
                            "Restaurar"
                            :
                            "Archivar"
                        }

                    </span>

                </button>


                <button
                    id="btnEliminar"
                    class="boton-accion"
                    style="
                        background:#c62828;
                        color:white;
                    "
                >

                    <span class="icono-accion">
                        🗑️
                    </span>

                    <span class="etiqueta-accion">
                        Eliminar
                    </span>

                </button>


            </div>

        </section>


        <!-- ==================================================
             DESPLEGABLES
             ================================================== -->

        <section class="grupo-desplegables">


            ${
                Object.keys(secciones)

                .map(clave=>`

                    <button
                        class="fila-desplegable"
                        data-seccion="${clave}"
                    >

                        <span
                            class="flecha-desplegable"
                        >
                            ▶
                        </span>


                        <span>

                            ${secciones[clave].icono}

                            ${secciones[clave].etiqueta}

                        </span>

                    </button>

                `)

                .join("")
            }


            <!-- ==============================================
                 CONTADOR DE HORMIGAS
                 Acción directa, NO desplegable
                 ============================================== -->

            <button
                class="fila-desplegable"
                id="btnContadorHormigas"
                data-seccion="contador"
            >

                <span
                    class="flecha-desplegable"
                    style="visibility:hidden;"
                >
                </span>


                <span>

                    🔢 Contador de hormigas

                </span>

            </button>


        </section>


        <div
            id="contenidoDesplegableWrap"
        ></div>

    `;


    // ==========================================================
    // REVISIÓN
    // ==========================================================

    document
    .getElementById("btnRevision")
    .onclick = ()=>{

        mostrarRevision(colonia);

    };


    // ==========================================================
    // ALIMENTACIÓN
    // ==========================================================

    document
    .getElementById("btnAlimentacion")
    .onclick = ()=>{

        if(
            typeof mostrarCuidados ===
            "function"
        ){

            mostrarCuidados(
                colonia
            );

        }else{

            alert(
                "Módulo Cuidados no disponible"
            );

        }

    };


    // ==========================================================
    // CONFIGURACIÓN
    // ==========================================================

    document
    .getElementById("btnConfiguracion")
    .onclick = ()=>{

        if(
            typeof mostrarConfiguracion ===
            "function"
        ){

            mostrarConfiguracion(
                colonia
            );

        }else{

            alert(
                "Módulo Configuración no disponible"
            );

        }

    };


    // ==========================================================
    // FOTOS
    // ==========================================================

    document
    .getElementById("btnFoto")
    .onclick = ()=>{

        document
        .getElementById("inputFoto")
        .click();

    };


    document
    .getElementById("inputFoto")
    .onchange = evento=>{

        const archivo =
            evento.target.files[0];


        if(!archivo){

            return;

        }


        comprimirImagen(

            archivo,

            800,

            0.7,

            base64=>{

                Storage.agregarFotoGaleria(
                    colonia.id,
                    base64
                );


                mostrarColonia(

                    Storage.obtenerColoniaPorId(
                        colonia.id
                    )

                );

            }

        );

    };


    // ==========================================================
    // DIARIO
    // ==========================================================

    document
    .getElementById("btnNuevoDiario")
    .onclick = ()=>{

        if(
            typeof mostrarFormularioDiario ===
            "function"
        ){

            mostrarFormularioDiario(
                colonia
            );

        }else{

            alert(
                "Módulo Diario no disponible"
            );

        }

    };


    // ==========================================================
    // MODIFICAR
    // ==========================================================

    document
    .getElementById("btnModificar")
    .onclick = ()=>{

        if(
            typeof mostrarFormularioColonia ===
            "function"
        ){

            mostrarFormularioColonia(
                colonia
            );

        }else{

            alert(
                "Formulario de modificación no disponible"
            );

        }

    };


    // ==========================================================
    // ARCHIVAR / RESTAURAR
    // ==========================================================

    document
    .getElementById("btnArchivar")
    .onclick = ()=>{

        if(colonia.archivada){

            if(
                confirm(
                    "¿Restaurar esta colonia?"
                )
            ){

                Storage.restaurarColonia(
                    colonia.id
                );


                mostrarListaColonias();

            }

        }else{

            if(
                confirm(
                    "¿Archivar esta colonia?"
                )
            ){

                Storage.archivarColonia(
                    colonia.id
                );


                mostrarListaColonias();

            }

        }

    };


    // ==========================================================
    // ELIMINAR
    // ==========================================================

    document
    .getElementById("btnEliminar")
    .onclick = ()=>{

        if(
            confirm(
                "¿Eliminar esta colonia definitivamente?"
            )
        ){

            Storage.eliminarColonia(
                colonia.id
            );


            mostrarListaColonias();

        }

    };


    // ==========================================================
    // CONTADOR DE HORMIGAS
    //
    // ACCESO DIRECTO
    // ==========================================================

    document
    .getElementById("btnContadorHormigas")
    .onclick = ()=>{

        if(
            typeof ConteoIA !== "undefined" &&
            typeof ConteoIA.iniciar ===
            "function"
        ){

            ConteoIA.iniciar(
                colonia
            );

        }else{

            alert(
                "El módulo de Conteo IA no está disponible."
            );

        }

    };


    // ==========================================================
    // SECCIÓN ABIERTA
    // ==========================================================

    let seccionAbierta = null;


    // ==========================================================
    // LISTENERS DEL CONTENIDO
    // ==========================================================

    function activarListenersContenido(
        clave
    ){

        const contenedor =
            document.getElementById(
                "contenidoDesplegableWrap"
            );


        // ======================================================
        // GALERÍA
        // ======================================================

        if(clave === "galeria"){

            contenedor
            .querySelectorAll(
                ".foto-galeria"
            )
            .forEach(img=>{

                img.addEventListener(
                    "click",
                    ()=>{

                        const indice =
                            img.dataset.indice;


                        const foto =
                            colonia
                            .foto
                            .galeria[indice];


                        if(
                            confirm(
                                "¿Poner esta foto como portada de la colonia?"
                            )
                        ){

                            Storage.establecerPortada(
                                colonia.id,
                                foto.imagen
                            );


                            mostrarColonia(

                                Storage.obtenerColoniaPorId(
                                    colonia.id
                                )

                            );

                        }

                    }
                );

            });

        }


        // ======================================================
        // AVISOS
        // ======================================================

        if(clave === "avisos"){

            contenedor
            .querySelectorAll(
                ".aviso-colonia-item"
            )
            .forEach(el=>{

                el.addEventListener(
                    "click",
                    ()=>{

                        const tipo =
                            el.dataset.tipo;


                        // --------------------------------------
                        // REVISIÓN
                        // --------------------------------------

                        if(
                            tipo ===
                            "revision"
                        ){

                            mostrarRevision(
                                colonia
                            );

                            return;

                        }


                        // --------------------------------------
                        // ALIMENTACIÓN / AGUA
                        // --------------------------------------

                        if(
                            tipo === "alimentacion" ||
                            tipo === "agua"
                        ){

                            if(
                                typeof mostrarCuidados ===
                                "function"
                            ){

                                mostrarCuidados(
                                    colonia
                                );

                            }

                            return;

                        }


                        // --------------------------------------
                        // AVISO MANUAL
                        // --------------------------------------

                        if(
                            tipo ===
                            "manual"
                        ){

                            const indice =
                                Number(
                                    el.dataset.indice
                                );


                            if(
                                confirm(
                                    "¿Marcar este aviso como resuelto?"
                                )
                            ){

                                Storage.eliminarAvisoManual(
                                    colonia.id,
                                    indice
                                );


                                mostrarColonia(

                                    Storage.obtenerColoniaPorId(
                                        colonia.id
                                    )

                                );

                            }

                        }

                    }
                );

            });

        }


        // ======================================================
        // IDENTIFICACIÓN
        // ======================================================

        if(
            clave === "identificacion" &&
            typeof activarListenersIdentificacion ===
            "function"
        ){

            activarListenersIdentificacion(
                colonia
            );

        }

    }


    // ==========================================================
    // DESPLEGABLES
    // ==========================================================

    document
    .querySelectorAll(
        ".fila-desplegable"
    )
    .forEach(boton=>{

        // El contador tiene su propio listener directo.
        // No debe entrar en el sistema de desplegables.

        if(
            boton.dataset.seccion ===
            "contador"
        ){

            return;

        }


        boton.addEventListener(
            "click",
            ()=>{

                const clave =
                    boton.dataset.seccion;


                const wrap =
                    document.getElementById(
                        "contenidoDesplegableWrap"
                    );


                // ----------------------------------------------
                // CERRAR LA SECCIÓN ACTUAL
                // ----------------------------------------------

                if(
                    seccionAbierta ===
                    clave
                ){

                    wrap.innerHTML =
                        "";


                    boton.classList.remove(
                        "activo"
                    );


                    boton
                    .querySelector(
                        ".flecha-desplegable"
                    )
                    .textContent =
                        "▶";


                    seccionAbierta =
                        null;


                    return;

                }


                // ----------------------------------------------
                // CERRAR OTRAS SECCIONES
                // ----------------------------------------------

                document
                .querySelectorAll(
                    ".fila-desplegable"
                )
                .forEach(b=>{

                    if(
                        b.dataset.seccion ===
                        "contador"
                    ){

                        return;

                    }


                    b.classList.remove(
                        "activo"
                    );


                    const flecha =
                        b.querySelector(
                            ".flecha-desplegable"
                        );


                    if(flecha){

                        flecha.textContent =
                            "▶";

                    }

                });


                // ----------------------------------------------
                // ABRIR
                // ----------------------------------------------

                boton.classList.add(
                    "activo"
                );


                boton
                .querySelector(
                    ".flecha-desplegable"
                )
                .textContent =
                    "▼";


                wrap.innerHTML = `

                    <section class="tarjeta">

                        ${
                            secciones[
                                clave
                            ].generar()
                        }

                    </section>

                `;


                seccionAbierta =
                    clave;


                activarListenersContenido(
                    clave
                );


                wrap.scrollIntoView({

                    behavior:"smooth",

                    block:"nearest"

                });

            }
        );

    });

};