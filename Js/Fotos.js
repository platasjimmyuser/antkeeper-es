window.comprimirImagen = function(archivo, maxAncho, calidad, callback, alError = console.error){

    const lector = new FileReader();
    lector.onerror = () => alError(lector.error);

    lector.onload = function(evento){

        const img = new Image();
        img.onerror = () => alError(new Error("No se pudo abrir la imagen."));

        img.onload = function(){

            let ancho = img.width;
            let alto = img.height;

            if (ancho > maxAncho) {

                alto = Math.round(alto * (maxAncho / ancho));
                ancho = maxAncho;

            }

            const canvas = document.createElement("canvas");

            canvas.width = ancho;
            canvas.height = alto;

            let base64;
            try {
                canvas.getContext("2d").drawImage(img, 0, 0, ancho, alto);
                base64 = canvas.toDataURL("image/jpeg", calidad);
                if (base64 === "data:,") {
                    throw new Error("No se pudo comprimir la imagen.");
                }
            } catch (error) {
                alError(error);
                return;
            }

            callback(base64);

        };

        img.src = evento.target.result;

    };

    lector.readAsDataURL(archivo);

};
