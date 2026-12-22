
function mostrarFormularioColonia(colonia = null) {

    const editando = colonia !== null;

    if (!editando) {
        Storage.guardarUltimaPantalla("nuevaColonia");
    }

    let fotoSeleccionada = null;
    let seleccionFoto = 0;
    let procesandoFoto = false;
    let guardando = false;

    const portada = editando ? Storage.obtenerPortada(colonia) : Storage.portadaPredeterminada;
    const especieActual = editando ? (colonia.especie ?? "") : "";
    const especies = Storage.obtenerTodasEspecies();
    if (editando && !especies.includes(especieActual)) {
        especies.unshift(especieActual);
    }

    function escaparHTML(valor) {
        return String(valor ?? "")
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;")
            .replace(/'/g, "&#39;");
    }

    const lugarActual = editando
        ? String(colonia.reina?.lugarCaptura ?? "")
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
                src="${escaparHTML(portada)}"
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
                    especies
                    .map(especie => `

                        <option
                            value="${escaparHTML(especie)}"
                            ${
                                editando &&
                                especieActual === especie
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

    const botonGuardar = document.getElementById("guardarNuevaColonia");

    // ==========================================
    // CARGAR FOTO
    // ==========================================

    function cargarFoto(evento) {

        const archivo = evento.target.files[0];

        if (!archivo || guardando) {
            return;
        }

        evento.target.value = "";
        const seleccion = ++seleccionFoto;
        procesandoFoto = true;
        botonGuardar.disabled = true;
        comprimirImagen(
            archivo,
            800,
            0.7,
            base64 => {
                if (seleccion !== seleccionFoto || !botonGuardar.isConnected) {
                    return;
                }
                fotoSeleccionada = base64;
                document.getElementById("vistaPreviaFoto").src = base64;
                procesandoFoto = false;
                botonGuardar.disabled = false;
            },
            () => {
                if (seleccion !== seleccionFoto || !botonGuardar.isConnected) {
                    return;
                }
                procesandoFoto = false;
                botonGuardar.disabled = false;
                alert("No se pudo preparar la fotografía. Selecciona otra imagen.");
            }
        );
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

    botonGuardar.onclick = async () => {
        if (guardando || procesandoFoto) {
            return;
        }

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

        const cambios = editando ? {} : {

            id: Storage.generarId("colonia"),

            nombre: nombre,

            especie: especie,

            foto: {
                portada: fotoSeleccionada ?? Storage.portadaPredeterminada,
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

        if (editando) {
            if (nombre !== String(colonia.nombre ?? "").trim()) {
                cambios.nombre = nombre;
            }
            if (especie !== especieActual) {
                cambios.especie = especie;
            }
            if (fotoSeleccionada) {
                cambios.foto = { portada: fotoSeleccionada };
            }

            const reina = {};
            if (fecha !== colonia.reina?.fechaCaptura) {
                reina.fechaCaptura = fecha;
            }
            if (lugarCaptura !== lugarActual.trim()) {
                reina.lugarCaptura = lugarCaptura;
            }
            if (Object.keys(reina).length) {
                cambios.reina = reina;
            }
        }

        guardando = true;
        botonGuardar.disabled = true;
        let guardada;
        try {
            guardada = await Storage.guardarFichaColonia(editando ? colonia.id : null, cambios);
        } catch (error) {
            if (botonGuardar.isConnected) {
                alert("No se pudo guardar la colonia. " + error.message);
            }
            return;
        } finally {
            guardando = false;
            botonGuardar.disabled = false;
        }
        if (botonGuardar.isConnected) {
            mostrarColonia(guardada);
        }
    };
}
