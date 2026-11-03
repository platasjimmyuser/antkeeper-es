
function mostrarFormularioColonia(colonia = null) {

    const editando = colonia !== null;

    if (!editando) {
        Storage.guardarUltimaPantalla("nuevaColonia");
    }

    let fotoSeleccionada = editando
        ? colonia.foto.portada
        : "Assets/Images/default-ant.png";

    function escaparHTML(valor) {
        return String(valor ?? "")
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;")
            .replace(/'/g, "&#39;");
    }

    const lugarActual = editando
        ? (colonia.reina?.lugarCaptura || "")
        : "";

    document.getElementById("app").innerHTML = `

        <section class="tarjeta">

            <h2>
                ${
                    editando
                    ? "✏️ Modificar colonia"
                    : "🐜 Nueva colonia"
                }
            </h2>

            <label>📷 Foto de colonia</label>

            <br><br>

            <button id="btnCamara">
                📷 Cámara
            </button>

            <input
                type="file"
                id="inputCamara"
                accept="image/*"
                capture="environment"
                hidden
            >

            <button id="btnGaleria">
                🖼️ Galería
            </button>

            <input
                type="file"
                id="inputGaleria"
                accept="image/*"
                hidden
            >

            <br><br>

            <img
                id="vistaPreviaFoto"
                src="${escaparHTML(fotoSeleccionada)}"
                class="foto-colonia"
                style="display:block;"
            >

            <br><br>

            <label for="nombreNuevaColonia">
                🐜 Nombre
            </label>

            <input
                id="nombreNuevaColonia"
                value="${
                    editando
                    ? escaparHTML(colonia.nombre)
                    : ""
                }"
                placeholder="Ej: Messor Barcelona"
            >

            <br><br>

            <label for="especieNuevaColonia">
                🧬 Especie
            </label>

            <select id="especieNuevaColonia">

                ${
                    Storage.obtenerTodasEspecies()
                    .map(especie => `

                        <option
                            value="${escaparHTML(especie)}"
                            ${
                                editando &&
                                colonia.especie === especie
                                ? "selected"
                                : ""
                            }
                        >
                            ${escaparHTML(especie)}
                        </option>

                    `).join("")
                }

            </select>

            <br><br>

            <label for="lugarCapturaNuevaColonia">
                📍 Lugar de captura
            </label>

            <input
                type="text"
                id="lugarCapturaNuevaColonia"
                value="${escaparHTML(lugarActual)}"
                placeholder="Ej: Vía Trajana, Barcelona"
                autocomplete="off"
            >

            <br><br>

            <label for="fechaNuevaColonia">
                📅 Fecha captura
            </label>

            <input
                type="date"
                id="fechaNuevaColonia"
                value="${
                    editando &&
                    colonia.reina?.fechaCaptura
                    ? Storage.convertirFechaaISO(
                        colonia.reina.fechaCaptura
                    )
                    : ""
                }"
            >

            <br><br>

            <button id="guardarNuevaColonia">
                💾 Guardar
            </button>

            <button id="cancelarNuevaColonia">
                ❌ Cancelar
            </button>

        </section>

    `;

    // ==========================================
    // CARGAR FOTO
    // ==========================================

    function cargarFoto(evento) {

        const archivo = evento.target.files[0];

        if (!archivo) {
            return;
        }

        fotoSeleccionada = URL.createObjectURL(
            archivo
        );

        const preview = document.getElementById(
            "vistaPreviaFoto"
        );

        preview.src = fotoSeleccionada;
        preview.style.display = "block";
    }

    // ==========================================
    // BOTONES DE FOTOGRAFÍA
    // ==========================================

    document.getElementById(
        "btnCamara"
    ).onclick = () => {

        document.getElementById(
            "inputCamara"
        ).click();
    };

    document.getElementById(
        "btnGaleria"
    ).onclick = () => {

        document.getElementById(
            "inputGaleria"
        ).click();
    };

    document.getElementById(
        "inputCamara"
    ).onchange = cargarFoto;

    document.getElementById(
        "inputGaleria"
    ).onchange = cargarFoto;

    // ==========================================
    // CANCELAR
    // ==========================================

    document.getElementById(
        "cancelarNuevaColonia"
    ).onclick = () => {

        if (editando) {
            mostrarColonia(colonia);
        } else {
            mostrarListaColonias();
        }
    };

    // ==========================================
    // GUARDAR COLONIA
    // ==========================================

    document.getElementById(
        "guardarNuevaColonia"
    ).onclick = () => {

        const nombre = document.getElementById(
            "nombreNuevaColonia"
        ).value.trim();

        const especie = document.getElementById(
            "especieNuevaColonia"
        ).value;

        const lugarCaptura = document.getElementById(
            "lugarCapturaNuevaColonia"
        ).value.trim();

        const fechaISO = document.getElementById(
            "fechaNuevaColonia"
        ).value;

        if (nombre === "") {
            alert("Introduce un nombre.");
            return;
        }

        if (fechaISO === "") {
            alert(
                "Selecciona una fecha de captura."
            );
            return;
        }

        const fecha = Storage.convertirISOaFecha(
            fechaISO
        );

        // ======================================
        // MODIFICAR COLONIA EXISTENTE
        // ======================================

        if (editando) {

            colonia.nombre = nombre;
            colonia.especie = especie;

            if (!colonia.foto) {
                colonia.foto = {
                    portada: "",
                    galeria: []
                };
            }

            colonia.foto.portada = fotoSeleccionada;

            if (!colonia.reina) {
                colonia.reina = {
                    estado: "🟢 Reina viva",
                    fechaCaptura: ""
                };
            }

            colonia.reina.fechaCaptura = fecha;
            colonia.reina.lugarCaptura = lugarCaptura;

            Storage.guardar();

            mostrarColonia(colonia);

            return;
        }

        // ======================================
        // CREAR NUEVA COLONIA
        // ======================================

        const nuevaColonia = {

            id: "colonia-" + Date.now(),

            nombre: nombre,

            especie: especie,

            foto: {
                portada: fotoSeleccionada,
                galeria: []
            },

            reina: {
                estado: "🟢 Reina viva",
                fechaCaptura: fecha,
                lugarCaptura: lugarCaptura
            },

            poblacion: {
                huevos: 0,
                larvas: 0,
                pupas: 0,
                obreras: 0
            },

            diario: [],

            revisiones: [],

            revision: {
                ultima: fecha,
                notas: ""
            },

            alimentacion: {
                ultima: "",
                alimento: ""
            },

            agua: {
                ultima: ""
            },

            parametros: {
                temperatura: "",
                humedad: ""
            },

            configuracion: {
                diasRevision: 15,
                diasAlimentacion: 7,
                diasAgua: 3
            },

            avisos: [],

            archivada: false,

            identificacionesIA: []

        };

        Storage.agregarColonia(nuevaColonia);

        mostrarColonia(nuevaColonia);
    };
}
