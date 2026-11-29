# El sitio de Aktham Ghanam

El sitio publicado en [akthamghanam.github.io/AkthamGhanam](https://akthamghanam.github.io/AkthamGhanam/) es una sola página en HTML, CSS y JavaScript, sin framework y sin dependencias que instalar.

<img src="../assets/readme/resuelvo.jpg" alt="Sección «Qué resuelvo» del sitio: una lista de problemas y el panel que explica cómo se trabaja cada uno" width="100%">

## Cómo se edita

Todo el contenido está en `src/page.html`. Después de cambiarlo, se genera `index.html`, que es el archivo que GitHub Pages publica. Desde la raíz del repositorio:

```bash
python3 build.py
```

Para verlo en tu computadora antes de subirlo:

```bash
python3 -m http.server 8000
```

Luego abre `http://localhost:8000` en el navegador.

## Estructura de archivos

```
├── README.md             Presentación que aparece en el perfil de GitHub
├── index.html            Página publicada (se genera, no se edita a mano)
├── build.py              Arma index.html a partir de src/page.html
├── src/
│   ├── page.html         Fuente de la página: estilos, contenido y animaciones
│   └── README.md         Este documento
└── assets/
    ├── img/              Fotografía de la portada (recortada, en WebP)
    ├── brand/            Isotipo y patrón AKTHAM, logos de Bytes, favicons
    └── readme/           Capturas que usan los README
```

## Propuesta alternativa

`src/propuesta.html` es una segunda versión del sitio, con otra identidad y otro recorrido. Se publica como `propuesta.html`, al lado de la página actual, y `build.py` genera las dos.

- **Inicio.** Una escena dibujada en `<canvas>` que se recorre con el scroll: el isotipo queda partido por el horizonte delante de un sol, la cámara pasa entre los cuernos y sigue dos curvas (economía y tecnología) hasta cruzar el sol.
- **Calculadora.** En «Qué resuelvo» el visitante mueve controles con sus datos y ve cuánto le cuesta su problema. Esa cuenta se puede enviar al formulario.
- **ANA.** Una conversación de demostración que el visitante responde como cliente.
- **Formulario por pasos.** Cuatro preguntas, vista previa del mensaje y borrador guardado en el navegador. Usa el mismo objeto `CONTACTO` al inicio del script.
- **Sin dependencias.** No carga GSAP ni Lenis; las animaciones son JavaScript propio. Tipografías: Bricolage Grotesque, Instrument Sans y Martian Mono. Colores: cobalto `#0049D8`, azul hondo `#04124F`, azafrán `#FFB627` y papel `#EEF1F8`.

Para que la propuesta pase a ser la página principal, en `build.py` cambia el destino de `propuesta.html` a `index.html` y el de `page.html` a otro nombre.

## Datos que faltan por completar

La página marca con una nota «Por completar» cada dato que todavía no está. Se encuentran buscando `class="pend"` en `src/page.html`.

- **Contacto.** Al inicio del script hay un objeto `CONTACTO` con `whatsapp` y `correo`. Al llenarlo aparecen los botones «Enviar por WhatsApp» y «Enviar por correo» con el mensaje ya escrito. El número va solo con dígitos y código de país.
- **Redes.** Los enlaces de YouTube, Instagram, X y Facebook van en las listas de la sección de contacto.
- **Historia, recorrido y participaciones.** Cada nota indica qué dato va en su lugar.

## Cómo está hecho

- **Animaciones:** [GSAP](https://gsap.com/) 3.12 con ScrollTrigger y scroll suave con [Lenis](https://lenis.darkroom.engineering/), cargados desde CDN.
- **Tipografías:** Playfair Display y Montserrat (identidad AKTHAM), Archivo e Inter (identidad Bytes), desde Google Fonts.
- **Sin JavaScript** el contenido se sigue leyendo completo; las animaciones solo se activan cuando cargan las librerías.
- **Movimiento reducido:** si el sistema lo pide (`prefers-reduced-motion`), la página se muestra sin animaciones.
- **Adaptable:** una sola hoja de estilos cubre escritorio y móvil.

## Identidad visual

| Color | HEX | Uso |
| --- | --- | --- |
| Negro Ónix | `#0B0B0C` | Fondo principal y texto |
| Blanco Puro | `#FFFFFF` | Texto sobre oscuro, isotipo |
| Gris Platino | `#E2E2E4` | Fondos claros |
| Grafito | `#2A2A2D` | Apoyo sobre negro |
| Oro Desierto | `#BD9B60` | Acento puntual |
| Verde Señal | `#509E2F` | Acento y botones |
| Verde Bytes | `#19510A` | Sección de Bytes Technology |
| Carbón | `#101820` | Sección de Bytes Technology |
| Verde Niebla | `#E8F0E4` | Fondo de la sección de Bytes |

Los titulares van en Playfair Display y los textos en Montserrat. La sección de Bytes usa Archivo e Inter, como indica su manual de marca.

## Derechos

El isotipo y la marca AKTHAM, el logo de Bytes Technology y la fotografía son de uso exclusivo de sus titulares. Las tipografías se distribuyen bajo la licencia SIL Open Font License.
