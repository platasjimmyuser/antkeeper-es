function mostrarInicio(){

    Storage.guardarUltimaPantalla("inicio");


    const avisos =
        Storage.obtenerAvisos();


    const colonias =
        Storage.obtenerColonias();


    // ==========================================================
    // AGRUPAR AVISOS POR COLONIA
    // ==========================================================

    const avisosPorColonia = {};


    avisos.forEach(aviso=>{

        if(!avisosPorColonia[aviso.coloniaId]){

            avisosPorColonia[aviso.coloniaId] = [];

        }


        avisosPorColonia[aviso.coloniaId].push(
            aviso
        );

    });


    const gruposAvisos =
        Object.keys(avisosPorColonia)

        .map(coloniaId=>{

            const colonia =
                Storage.obtenerColoniaPorId(
                    coloniaId
                );


            return {

                coloniaId,

                colonia,

                avisos:
                    avisosPorColonia[coloniaId]

            };

        })

        .filter(grupo=>grupo.colonia);


    // ==========================================================
    // INTERFAZ
    // ==========================================================

    document.getElementById("app").innerHTML = `


    <section class="tarjeta resumen">


        <h2>🏠 Escritorio</h2>



        <div class="resumen-datos">


            <div
                class="widget-resumen"
                id="widgetColonias"
            >

                <strong>
                    ${colonias.length}
                </strong>

                <span>
                    🐜 Colonias
                </span>

            </div>



            <div
                class="widget-resumen"
                id="widgetReinas"
            >

                <strong>
                    ${colonias.length}
                </strong>

                <span>
                    👑 Reinas
                </span>

            </div>



            <div
                class="widget-resumen"
                id="widgetAvisos"
            >

                <strong>
                    ${avisos.length}
                </strong>

                <span>
                    🚨 Avisos
                </span>

            </div>


        </div>


    </section>





    <section class="tarjeta">


        <h2>
            🚨 Atención necesaria
        </h2>



        ${
            gruposAvisos.length === 0

            ?

            "<p>🟢 No hay avisos pendientes.</p>"

            :

            gruposAvisos.map(grupo=>`

                <article

                    class="aviso aviso-amarillo aviso-colonia-grupo"

                    data-colonia="${grupo.coloniaId}"

                    style="
                        cursor:pointer;
                        margin-bottom:10px;
                    "
                >


                    <h3>

                        🐜 ${grupo.colonia.nombre}

                    </h3>


                    <p style="
                        font-size:28px;
                        font-weight:bold;
                        margin:5px 0;
                    ">

                        🚨 ${grupo.avisos.length}

                        <span style="
                            font-size:16px;
                            font-weight:normal;
                        ">

                            ${
                                grupo.avisos.length === 1
                                ?
                                "aviso pendiente"
                                :
                                "avisos pendientes"
                            }

                        </span>

                    </p>


                </article>


            `).join("")

        }


    </section>





    <section class="tarjeta">


        <h2>
            🐜 Mis colonias
        </h2>



        ${
            colonias.length === 0

            ?

            "<p>No hay colonias creadas.</p>"

            :

            colonias.map(colonia=>`


            <article

                class="colonia-card"

                data-id="${colonia.id}"
            >


                <img

                    src="${colonia.foto.portada}"

                    class="mini-foto"
                >


                <div>


                    <h3>

                        ${colonia.nombre}

                    </h3>


                    <p>

                        🧬 ${colonia.especie}

                    </p>


                    <p>

                        ${colonia.reina.estado}

                    </p>


                    <p>

                        🐜 Obreras:

                        ${colonia.poblacion.obreras}

                    </p>


                </div>


            </article>


            `).join("")

        }


    </section>



    `;


    // ==========================================================
    // CLIC EN COLONIAS
    // ==========================================================

    document

    .querySelectorAll(
        ".colonia-card"
    )

    .forEach(card=>{


        card.addEventListener(
            "click",
            ()=>{


                const colonia =
                    Storage.obtenerColoniaPorId(

                        card.dataset.id

                    );


                if(
                    typeof mostrarColonia ===
                    "function"
                ){

                    mostrarColonia(
                        colonia
                    );

                }


            }
        );


    });


    // ==========================================================
    // CLIC EN AVISOS AGRUPADOS
    // ==========================================================

    document

    .querySelectorAll(
        ".aviso-colonia-grupo"
    )

    .forEach(aviso=>{


        aviso.addEventListener(
            "click",
            ()=>{


                const colonia =
                    Storage.obtenerColoniaPorId(

                        aviso.dataset.colonia

                    );


                if(
                    typeof mostrarColonia ===
                    "function"
                ){

                    mostrarColonia(
                        colonia
                    );

                }


            }
        );


    });


    // ==========================================================
    // WIDGET COLONIAS
    // ==========================================================

    document

    .getElementById(
        "widgetColonias"
    )

    ?.addEventListener(
        "click",
        ()=>{


            mostrarListaColonias();


        }
    );


    // ==========================================================
    // WIDGET AVISOS
    // ==========================================================

    document

    .getElementById(
        "widgetAvisos"
    )

    ?.addEventListener(
        "click",
        ()=>{


            document

            .querySelector(
                ".aviso-colonia-grupo"
            )

            ?.scrollIntoView({

                behavior:"smooth"

            });


        }
    );


}