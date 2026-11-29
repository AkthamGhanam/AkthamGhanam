# El correo del formulario

El formulario del sitio envía cada mensaje a `Codigo.gs`, un programa pequeño que corre en tu cuenta de Google y te lo hace llegar a **ghanamaktham@gmail.com** con tu isotipo, el asunto y los datos de quien escribe.

- **Asunto:** `Nuevo mensaje de María Pérez · Un proyecto o una idea`.
- **Responder:** al darle «Responder», tu respuesta va directo al correo de la persona.
- **Costo:** ninguno. Google permite unos 100 correos al día con una cuenta gratuita.

Mientras no lo publiques, el formulario sigue funcionando de otra forma: abre el correo de quien escribe con el mensaje ya redactado.

## Publicarlo (una sola vez, unos 5 minutos)

1. Entra a [script.google.com](https://script.google.com) con la cuenta **ghanamaktham@gmail.com** y pulsa **Nuevo proyecto**.
2. Borra lo que aparece en el editor y pega todo el contenido de [`Codigo.gs`](Codigo.gs). Ponle un nombre al proyecto, por ejemplo «Formulario del sitio».
3. Pulsa **Implementar → Nueva implementación**. En el engranaje elige **Aplicación web** y deja:
   - **Ejecutar como:** Yo.
   - **Quién tiene acceso:** Cualquier usuario.
4. Pulsa **Implementar**. Google te pedirá permiso para enviar correos en tu nombre: acéptalo. Si aparece «Google no ha verificado esta aplicación», entra en **Configuración avanzada** y continúa: el programa es tuyo.
5. Copia la **URL de la aplicación web** (termina en `/exec`).
6. Pégala en `src/page.html`, en la línea `var CONTACTO={ correo:'…', servicio:'' };`, entre las comillas de `servicio`. Después genera la página con `python3 build.py` y súbela.

Para comprobar que quedó publicado, abre esa URL en el navegador: debe responder `{"ok":true,…}`.

## Si cambias el programa

Los cambios en `Codigo.gs` no se aplican solos. En el editor: **Implementar → Gestionar implementaciones → editar (lápiz) → Versión: Nueva versión → Implementar**. La URL se mantiene.

## Qué cuida

- El destinatario está fijo en el programa. Nada de lo que llegue desde la página puede cambiar a quién se le escribe.
- Todo lo que escribe el visitante se limpia antes de entrar al correo, así no puede meter HTML ni enlaces disfrazados.
- Recorta cada campo a su tamaño máximo y rechaza datos incompletos.
- Tiene una trampa invisible para robots y un tope de 6 mensajes por minuto.

El logo del correo es `assets/brand/aktham-isotipo-correo.png` y se carga desde el sitio publicado.
