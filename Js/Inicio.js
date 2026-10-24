
function mostrarInicio() {

    Storage.guardarUltimaPantalla("inicio");

    const avisos = Storage.obtenerAvisos() || [];
    const colonias = Storage.obtenerColonias() || [];

    // ================================================
    // AGRUPAR AVISOS POR COLONIA
    // ================================================

    const avisosPorColonia = {};

    avisos.forEach(aviso => {

        if (!aviso || !aviso.coloniaId) return;

        if (!avisosPorColonia[aviso.coloniaId]) {
            avisosPorColonia[aviso.coloniaId] = [];
        }

        avisosPorColonia[aviso.coloniaId].push(aviso);

    });

    // ================================================
    // FECHAS DE LOS AVISOS
    // ================================================

    function convertirFecha(valor) {

        if (!valor) return null;

        if (typeof valor === "number") {
            const fecha = new Date(valor);
            return isNaN(fecha.getTime())
                ? null
                : fecha.getTime();
        }

        if (typeof valor !== "string") {
            return null;
        }

        const texto = valor.trim();

        const formatoES =
            texto.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);

        if (formatoES) {

            const fecha = new Date(
                Number(formatoES[3]),
                Number(formatoES[2]) - 1,
                Number(formatoES[1])
            );

            return isNaN(fecha.getTime())
                ? null
                : fecha.getTime();
        }

        const fecha = new Date(texto);

        return isNaN(fecha.getTime())
            ? null
            : fecha.getTime();
    }

    function fechaInicioAviso(aviso, colonia) {

        const fechaDirecta =
            convertirFecha(aviso.fechaInicio) ??
            convertirFecha(aviso.fecha) ??
            convertirFecha(aviso.creadoEn) ??
            convertirFecha(aviso.createdAt);

        if (fechaDirecta !== null) {
            return fechaDirecta;
        }

        const tipo = String(
            aviso.tipo || ""
        ).toLowerCase();

        const reglas = [
            {
                nombre: "revision",
                fecha: colonia.revision?.ultima,
                dias: colonia.configuracion?.diasRevision ?? 15
            },
            {
                nombre: "alimentacion",
                fecha: colonia.alimentacion?.ultima,
                dias: colonia.configuracion?.diasAlimentacion ?? 7
            },
            {
                nombre: "agua",
                fecha: colonia.agua?.ultima,
                dias: colonia.configuracion?.diasAgua ?? 3
            }
        ];

        const regla = reglas.find(
            item => tipo === item.nombre
        );

        if (!regla) return null;

        const ultimaFecha =
            convertirFecha(regla.fecha);

        if (ultimaFecha === null) return null;

        const dias = Number(regla.dias);

        if (!Number.isFinite(dias)) {
            return null;
        }

        const inicio = new Date(ultimaFecha);

        inicio.setDate(
            inicio.getDate() + dias + 1
        );

        return inicio.getTime();
    }

    // ================================================
    // ORDENAR COLONIAS
    // ================================================

    const coloniasOrdenadas = colonias
        .map((colonia, indice) => {

            const pendientes =
                avisosPorColonia[colonia.id] || [];

            const fechas = pendientes
                .map(aviso =>
                    fechaInicioAviso(aviso, colonia)
                )
                .filter(fecha => fecha !== null);

            return {
                colonia,
                indice,
                pendientes,
                fechaPrimerAviso:
                    fechas.length
                        ? Math.min(...fechas)
                        : null
            };

        })
        .sort((a, b) => {

            const aTiene = a.pendientes.length > 0;
            const bTiene = b.pendientes.length > 0;

            if (aTiene !== bTiene) {
                return aTiene ? -1 : 1;
            }

            if (aTiene && bTiene) {

                if (
                    a.fechaPrimerAviso !== null &&
                    b.fechaPrimerAviso !== null
                ) {
                    const diferencia =
                        a.fechaPrimerAviso -
                        b.fechaPrimerAviso;

                    if (diferencia !== 0) {
                        return diferencia;
                    }
                }

                if (a.fechaPrimerAviso !== null) {
                    return -1;
                }

                if (b.fechaPrimerAviso !== null) {
                    return 1;
                }
            }

            return a.indice - b.indice;
        });

    // ================================================
    // ESCAPAR TEXTO PARA HTML
    // ================================================

    function escaparHTML(valor) {

        return String(valor ?? "")
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;")
            .replace(/'/g, "&#39;");
    }

    // ================================================
    // INTERFAZ DEL ESCRITORIO
    // ================================================

    document.getElementById("app").innerHTML = `

        <section class="tarjeta resumen">

            <h2>🏠 Escritorio</h2>

            <div class="resumen-datos">

                <div
                    class="widget-resumen"
                    id="widgetColonias"
                >
                    <strong>${colonias.length}</strong>
                    <span>🐜 Colonias</span>
                </div>

                <div
                    class="widget-resumen"
                    id="widgetReinas"
                >
                    <strong>${colonias.length}</strong>
                    <span>👑 Reinas</span>
                </div>

                <div
                    class="widget-resumen"
                    id="widgetAvisos"
                >
                    <strong>${avisos.length}</strong>
                    <span>🚨 Avisos</span>
                </div>

            </div>

        </section>

        <section class="tarjeta" id="seccionColonias">

            <h2>🐜 Mis colonias</h2>

            ${
                coloniasOrdenadas.length === 0

                ? "<p>No hay colonias creadas.</p>"

                : coloniasOrdenadas.map(item => {

                    const colonia = item.colonia;
                    const pendientes = item.pendientes;

                    const nombre =
                        escaparHTML(colonia.nombre);

                    const especie =
                        escaparHTML(colonia.especie);

                    const reina =
                        escaparHTML(
                            colonia.reina?.estado || ""
                        );

                    const obreras =
                        escaparHTML(
                            colonia.poblacion?.obreras ?? 0
                        );

                    const foto =
                        escaparHTML(
                            colonia.foto?.portada || ""
                        );

                    return `

                        <article
                            class="colonia-card"
                            data-id="${escaparHTML(colonia.id)}"
                            style="
                                display:flex;
                                align-items:center;
                                gap:12px;
                                cursor:pointer;
                            "
                        >

                            <img
                                src="${foto}"
                                class="mini-foto"
                                alt="Foto de ${nombre}"
                            >

                            <div
                                style="
                                    flex:1;
                                    min-width:0;
                                "
                            >

                                <h3>${nombre}</h3>

                                <p>🧬 ${especie}</p>

                                <p>${reina}</p>

                                <p>🐜 Obreras: ${obreras}</p>

                            </div>

                            ${
                                pendientes.length > 0

                                ? `

                                    <div
                                        class="indicadores-avisos"
                                        aria-label="${pendientes.length} avisos pendientes"
                                        style="
                                            display:flex;
                                            align-items:center;
                                            justify-content:center;
                                            gap:8px;
                                            margin-left:auto;
                                            margin-right:110px;
                                            flex-shrink:0;
                                        "
                                    >

                                        <span
                                            aria-hidden="true"
                                            style="
                                                display:flex;
                                                align-items:center;
                                                justify-content:center;
                                                width:70px;
                                                height:70px;
                                                min-width:70px;
                                                font-size:54px;
                                                line-height:1;
                                            "
                                        >🚨</span>

                                        <span
                                            style="
                                                display:flex;
                                                align-items:center;
                                                justify-content:center;
                                                width:70px;
                                                height:70px;
                                                min-width:70px;
                                                border-radius:50%;
                                                background:#d00000;
                                                color:#ffffff;
                                                font-size:30px;
                                                font-weight:800;
                                                line-height:1;
                                                flex-shrink:0;
                                            "
                                        >${pendientes.length}</span>

                                    </div>

                                `

                                : ""
                            }

                        </article>

                    `;

                }).join("")
            }

        </section>

    `;

    // ================================================
    // CLIC EN COLONIAS
    // ================================================

    document.querySelectorAll(
        ".colonia-card"
    ).forEach(card => {

        card.addEventListener("click", () => {

            const colonia =
                Storage.obtenerColoniaPorId(
                    card.dataset.id
                );

            if (
                colonia &&
                typeof mostrarColonia === "function"
            ) {
                mostrarColonia(colonia);
            }

        });

    });

    // ================================================
    // WIDGET COLONIAS
    // ================================================

    document.getElementById(
        "widgetColonias"
    )?.addEventListener("click", () => {

        if (
            typeof mostrarListaColonias === "function"
        ) {
            mostrarListaColonias();
        }

    });

    // ================================================
    // WIDGET AVISOS
    // ================================================

    document.getElementById(
        "widgetAvisos"
    )?.addEventListener("click", () => {

        const primeraConAvisos =
            coloniasOrdenadas.find(
                item => item.pendientes.length > 0
            );

        if (!primeraConAvisos) return;

        const tarjetas =
            document.querySelectorAll(
                ".colonia-card"
            );

        const tarjeta = Array.from(tarjetas).find(
            elemento =>
                elemento.dataset.id ===
                String(primeraConAvisos.colonia.id)
        );

        tarjeta?.scrollIntoView({
            behavior: "auto",
            block: "center"
        });

    });

}
