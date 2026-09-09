window.mostrarManual = function(){

    Storage.guardarUltimaPantalla("manual");


    document.getElementById("app").innerHTML = `

    <section class="tarjeta">

        <button id="btnVolverManual">

        ⬅️ Volver a Ajustes

        </button>

    </section>


    <section class="tarjeta">

        <h2>❓ Manual de usuario</h2>

        <p style="font-size:12px;color:#777;">Guía completa de AntKeeper ES.</p>

    </section>


    <section class="tarjeta">

        <details>

            <summary><strong>🐜 ¿Qué es AntKeeper ES?</strong></summary>

            <br>

            <p>AntKeeper ES es una app para llevar el control de tus colonias de hormigas: revisiones, avisos de mantenimiento, fotos, diario y evolución de la población.</p>

            <p>Es una PWA (Progressive Web App): se instala desde el navegador, no desde una tienda de apps, y funciona igual que una app normal.</p>

            <p><strong>Importante:</strong> los datos se guardan solo en el dispositivo donde se usa la app, no en un servidor. Cada dispositivo tiene sus propios datos, independientes entre sí.</p>

        </details>

    </section>


    <section class="tarjeta">

        <details>

            <summary><strong>📲 Instalar la app</strong></summary>

            <br>

            <p><strong>En Android (Chrome):</strong></p>

            <p>Abre la web de la app en Chrome. Aparecerá un aviso para instalarla, o puedes ir al menú (⋮) → "Instalar aplicación".</p>

            <p><strong>En iPhone (Safari):</strong></p>

            <p>Abre la web de la app en Safari, pulsa el botón de compartir (cuadrado con flecha hacia arriba) y elige "Añadir a pantalla de inicio".</p>

        </details>

    </section>


    <section class="tarjeta">

        <details>

            <summary><strong>🏠 Pantalla de Inicio</strong></summary>

            <br>

            <p>Muestra un resumen (colonias, reinas, avisos), la sección "🚨 Atención necesaria" con los avisos activos, y la lista de "🐜 Mis colonias". Puedes tocar cualquier colonia o aviso para ir directo a su ficha.</p>

        </details>

    </section>


    <section class="tarjeta">

        <details>

            <summary><strong>🐜 Colonias</strong></summary>

            <br>

            <p><strong>Crear una colonia:</strong> pulsa "➕ Añadir", añade foto, nombre, especie y fecha de captura, y guarda.</p>

            <p><strong>Modificar:</strong> desde la ficha de la colonia, botón "✏️ Modificar".</p>

            <p><strong>📦 Archivar:</strong> oculta la colonia de la lista activa sin borrar sus datos.</p>

            <p><strong>♻️ Restaurar:</strong> devuelve una colonia archivada a la lista de activas.</p>

            <p><strong>🗑️ Eliminar:</strong> borra la colonia y sus datos de forma permanente (pide confirmación).</p>

        </details>

    </section>


    <section class="tarjeta">

        <details>

            <summary><strong>📋 Ficha de una colonia</strong></summary>

            <br>

            <p>La cabecera muestra foto, nombre, estado, reina, especie y fecha de captura. "📊 Estado actual" muestra los números de huevos, larvas, pupas y obreras.</p>

            <p><strong>⚡ Acciones:</strong></p>

            <p>🔍 <strong>Revisión</strong>: registra población, estado de la reina, temperatura, humedad y notas.</p>

            <p>🍽 <strong>Alimentación</strong>: marca hoy como última alimentación.</p>

            <p>⚙️ <strong>Configurar avisos</strong>: ajusta cada cuántos días avisa esta colonia.</p>

            <p>📷 <strong>Fotos</strong>: añade una foto nueva a la galería.</p>

            <p>📝 <strong>Diario</strong>: añade una anotación manual.</p>

            <p>✏️ <strong>Modificar</strong>: edita los datos básicos.</p>

            <p>📦/♻️ <strong>Archivar / Restaurar</strong>.</p>

            <p>🗑️ <strong>Eliminar</strong>.</p>

            <p><strong>Apartados desplegables:</strong> Diario (anotaciones ordenadas por fecha), Alimentación, Parámetros, Avisos (tócalos para resolverlos y que desaparezcan), Galería (toca una foto para ponerla de portada), Evolución (gráfica de población), Contador de hormigas (sube una foto y pulsa el botón para que la IA cuente cuántas hormigas hay) e Identificación de especies (próximamente, con IA).</p>

        </details>

    </section>


    <section class="tarjeta">

        <details>

            <summary><strong>🚨 Avisos automáticos</strong></summary>

            <br>

            <p>La app avisa sola comparando la fecha de hoy con la última revisión, alimentación o agua. Por defecto: 15 días sin revisión, 7 sin alimentar, 3 sin agua — configurable por cada colonia en "⚙️ Configurar avisos".</p>

            <p>Los avisos aparecen en Inicio y en la ficha de cada colonia. Al resolver la acción, el aviso desaparece solo.</p>

        </details>

    </section>


    <section class="tarjeta">

        <details>

            <summary><strong>⚙️ Ajustes</strong></summary>

            <br>

            <p><strong>💾 Copia de seguridad:</strong> genera un texto con todos tus datos, cópialo y guárdalo (Notas, email...). Para restaurar, pega ese texto y pulsa Restaurar.</p>

            <p><strong>🧬 Especies personalizadas:</strong> añade especies que no estén en la lista.</p>

            <p><strong>🗑️ Borrar todos los datos:</strong> elimina todo lo guardado en el dispositivo. No se puede deshacer.</p>

        </details>

    </section>


    <section class="tarjeta">

        <details>

            <summary><strong>❓ Preguntas frecuentes</strong></summary>

            <br>

            <p><strong>¿Funciona sin internet?</strong> Sí, una vez instalada. Solo hace falta internet la primera vez.</p>

            <p><strong>¿Se sincronizan móvil y tablet?</strong> No todavía. Usa la copia de seguridad para pasar datos entre dispositivos.</p>

            <p><strong>¿Qué pasa si desinstalo la app?</strong> Se pierden los datos de ese dispositivo, salvo que hayas hecho copia de seguridad antes.</p>

            <p><strong>¿Se actualiza sola?</strong> Sí, al abrirla con internet siempre carga la versión más reciente.</p>

        </details>

    </section>

    `;


    document
    .getElementById("btnVolverManual")
    .onclick = ()=>{

        if(typeof mostrarPantallaAjustes === "function"){

            mostrarPantallaAjustes();

        }

    };


};