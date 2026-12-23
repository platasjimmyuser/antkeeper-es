
function mostrarInicio() {

    Storage.guardarUltimaPantalla("inicio");

    const avisos = Storage.obtenerAvisos() || [];
    const colonias = Storage.obtenerColonias() || [];

    // ==========================================
    // ESTILOS ADAPTABLES DEL ESCRITORIO
    // ==========================================

    let estilos = document.getElementById(
        "antkeeper-inicio-responsive"
    );

    if (!estilos) {
        estilos = document.createElement("style");
        estilos.id = "antkeeper-inicio-responsive";
        document.head.appendChild(estilos);
    }

    estilos.textContent = `
        #seccionColonias .colonia-card {
            display: grid !important;
            grid-template-columns: 80px minmax(0, 1fr) auto;
            align-items: center;
            column-gap: 14px;
            min-width: 0;
            box-sizing: border-box;
            cursor: pointer;
        }

        #seccionColonias .foto-colonia-inicio {
            width: 80px !important;
            height: 80px !important;
            min-width: 80px;
            border-radius: 50%;
            object-fit: cover;
            display: block;
        }

        #seccionColonias .datos-colonia-inicio {
            min-width: 0;
            overflow-wrap: anywhere;
        }

        #seccionColonias .datos-colonia-inicio h3 {
            margin-top: 0;
            overflow-wrap: anywhere;
        }

        #seccionColonias .datos-colonia-inicio p {
            overflow-wrap: anywhere;
        }

        #seccionColonias .indicadores-avisos {
            display: flex;
            align-items: center;
            justify-content: center;
            gap: 8px;
            margin-right: 110px;
            flex-shrink: 0;
        }

        #seccionColonias .sirena-aviso {
            width: 70px;
            height: 70px;
            flex: 0 0 70px;
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 54px;
            line-height: 1;
        }

        #seccionColonias .circulo-aviso {
            width: 70px;
            height: 70px;
            flex: 0 0 70px;
            border-radius: 50%;
            background: #d00000;
            color: #ffffff;
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 30px;
            font-weight: 800;
            line-height: 1;
        }

        @media (max-width: 700px) {

            #seccionColonias .colonia-card {
                grid-template-columns:
                    52px minmax(0, 1fr) auto;
                column-gap: 10px;
                padding: 12px 10px;
            }

            #seccionColonias .foto-colonia-inicio {
                width: 52px !important;
                height: 52px !important;
                min-width: 52px;
            }

            #seccionColonias .datos-colonia-inicio h3 {
                font-size: 15px;
                line-height: 1.3;
                margin-bottom: 8px;
            }

            #seccionColonias .datos-colonia-inicio p {
                font-size: 13px;
                line-height: 1.4;
                margin: 5px 0;
            }

            #seccionColonias .indicadores-avisos {
                gap: 4px;
                margin-right: 0;
            }

            #seccionColonias .sirena-aviso {
                width: 38px;
                height: 38px;
                flex-basis: 38px;
                font-size: 32px;
            }

            #seccionColonias .circulo-aviso {
                width: 38px;
                height: 38px;
                flex-basis: 38px;
                font-size: 19px;
            }
        }

        @media (max-width: 370px) {

            #seccionColonias .colonia-card {
                grid-template-columns:
                    42px minmax(0, 1fr) auto;
                column-gap: 7px;
                padding: 10px 7px;
            }

            #seccionColonias .foto-colonia-inicio {
                width: 42px !important;
                height: 42px !important;
                min-width: 42px;
            }

            #seccionColonias .sirena-aviso {
                width: 30px;
                height: 30px;
                flex-basis: 30px;
                font-size: 26px;
            }

            #seccionColonias .circulo-aviso {
                width: 30px;
                height: 30px;
                flex-basis: 30px;
                font-size: 16px;
            }

            #seccionColonias .datos-colonia-inicio h3 {
                font-size: 14px;
            }

            #seccionColonias .datos-colonia-inicio p {
                font-size: 12px;
            }
        }
    `;

    // ==========================================
    // AGRUPAR AVISOS POR COLONIA
    // ==========================================

    const avisosPorColonia = {};

    avisos.forEach(aviso => {

        if (!aviso || !aviso.coloniaId) return;

        if (!avisosPorColonia[aviso.coloniaId]) {
            avisosPorColonia[aviso.coloniaId] = [];
        }

        avisosPorColonia[aviso.coloniaId].push(aviso);
    });

    // ==========================================
    // CONVERTIR FECHAS
    // ==========================================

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

        const formatoES = texto.match(
            /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/
        );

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

    // ==========================================
    // ANTIGÜEDAD DE LOS AVISOS
    // ==========================================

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
            item => item.nombre === tipo
        );

        if (!regla) return null;

        const ultimaFecha = convertirFecha(
            regla.fecha
        );

        if (ultimaFecha === null) return null;

        const dias = Number(regla.dias);

        if (!Number.isFinite(dias)) return null;

        const inicio = new Date(ultimaFecha);

        inicio.setDate(
            inicio.getDate() + dias + 1
        );

        return inicio.getTime();
    }

    // ==========================================
    // ORDENAR COLONIAS
    // ==========================================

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
                fechaPrimerAviso: fechas.length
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

    // ==========================================
    // PROTEGER TEXTO HTML
    // ==========================================

    function escaparHTML(valor) {

        return String(valor ?? "")
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;")
            .replace(/'/g, "&#39;");
    }

    // ==========================================
    // CONSTRUIR TARJETAS
    // ==========================================

    const tarjetasHTML = coloniasOrdenadas.map(
        item => {

            const colonia = item.colonia;
            const pendientes = item.pendientes;

            const nombre = escaparHTML(
                colonia.nombre
            );

            const especie = escaparHTML(
                colonia.especie
            );

            const reina = escaparHTML(
                colonia.reina?.estado || ""
            );

            const obreras = escaparHTML(
                colonia.poblacion?.obreras ?? 0
            );

            const foto = escaparHTML(
                Storage.obtenerPortada(colonia)
            );

            const id = escaparHTML(
                colonia.id
            );

            const indicadores = pendientes.length > 0
                ? `
                    <div
                        class="indicadores-avisos"
                        aria-label="${pendientes.length} avisos pendientes"
                    >
                        <span
                            class="sirena-aviso"
                            aria-hidden="true"
                        >🚨</span>

                        <span class="circulo-aviso">
                            ${pendientes.length}
                        </span>
                    </div>
                `
                : "";

            return `
                <article
                    class="colonia-card"
                    data-id="${id}"
                >

                    <img
                        src="${foto}"
                        class="mini-foto foto-colonia-inicio"
                        alt="Foto de ${nombre}"
                    >

                    <div class="datos-colonia-inicio">

                        <h3>${nombre}</h3>

                        <p>🧬 ${especie}</p>

                        <p>${reina}</p>

                        <p>🐜 Obreras: ${obreras}</p>

                    </div>

                    ${indicadores}

                </article>
            `;
        }
    ).join("");

    // ==========================================
    // MOSTRAR ESCRITORIO
    // ==========================================

    const app = document.getElementById("app");

    if (!app) return;

    app.innerHTML = `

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

        <section
            class="tarjeta"
            id="seccionColonias"
        >

            <h2>🐜 Mis colonias</h2>

            ${
                coloniasOrdenadas.length === 0
                    ? "<p>No hay colonias creadas.</p>"
                    : tarjetasHTML
            }

        </section>
    `;

    // ==========================================
    // ABRIR COLONIA
    // ==========================================

    document.querySelectorAll(
        "#seccionColonias .colonia-card"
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

    // ==========================================
    // WIDGET COLONIAS
    // ==========================================

    document.getElementById(
        "widgetColonias"
    )?.addEventListener("click", () => {

        if (
            typeof mostrarListaColonias === "function"
        ) {
            mostrarListaColonias();
        }
    });

    // ==========================================
    // WIDGET AVISOS
    // ==========================================

    document.getElementById(
        "widgetAvisos"
    )?.addEventListener("click", () => {

        const primeraConAvisos =
            coloniasOrdenadas.find(
                item => item.pendientes.length > 0
            );

        if (!primeraConAvisos) return;

        const tarjeta = Array.from(
            document.querySelectorAll(
                "#seccionColonias .colonia-card"
            )
        ).find(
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
