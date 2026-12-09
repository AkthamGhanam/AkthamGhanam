# El sitio de Aktham Ghanam

El sitio publicado en [akthamghanam.github.io/AkthamGhanam](https://akthamghanam.github.io/AkthamGhanam/) es una sola página en HTML, CSS y JavaScript, sin framework y sin dependencias que instalar.

<img src="../assets/readme/sitio.jpg" alt="Sección «Servicios» del sitio: páginas web y sistemas a la medida y, aparte, análisis económico" width="100%">

## Cómo está organizada

Es una página corta, con poco texto. Presenta lo que ofrezco: páginas web y sistemas para empresas. Después de la portada vienen tres secciones:

1. **Servicios.** Los dos principales, **páginas web** y **sistemas a la medida**, y debajo, como **servicio aparte**, el **análisis económico**. Cada uno lleva al formulario con su tema ya elegido.
2. **Trabajos.** Una fila por proyecto: NIVEL, ANA AI, Education y Economía interactiva.
3. **Hablemos.** El formulario de contacto y el correo directo.

Arriba queda fija una barra con el nombre, las secciones y el botón «Hablemos». Abajo, un pie de una línea con las redes.

## El formulario

Pide nombre, correo, teléfono (opcional), qué necesita la persona y su mensaje.

- Cada mensaje llega a mi correo con mi isotipo, el asunto y los datos de quien escribe. De eso se encarga un programa pequeño de Google Apps Script; cómo publicarlo está en [`correo/README.md`](../correo/README.md).
- Mientras ese programa no esté publicado, el formulario abre el correo de quien escribe con el mensaje ya redactado.
- Avisa de los errores mientras la persona escribe y, si el envío falla, conserva lo escrito y ofrece el correo directo.
- Guarda un borrador en el navegador de la persona (`localStorage`) y lo borra al enviar. No sale de su dispositivo.

Las opciones de «¿Qué necesitas?» están en dos sitios que deben coincidir: el `<select>` de `src/page.html` y la lista `TEMAS` de `correo/Codigo.gs`. Un tema que el programa no conozca llega como «Un mensaje nuevo».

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
├── sitemap.xml           Mapa del sitio (se genera)
├── build.py              Arma index.html y sitemap.xml a partir de src/page.html
├── correo/
│   ├── Codigo.gs         Programa que envía a mi correo los mensajes del formulario
│   └── README.md         Cómo publicarlo
├── src/
│   ├── page.html         Fuente de la página: estilos, contenido y animaciones
│   └── README.md         Este documento
└── assets/
    ├── img/              Fotografía de la portada (recortada, en WebP) e imagen para compartir
    ├── brand/            Isotipo y patrón AKTHAM, logos de Bytes, favicons
    └── readme/           Capturas que usan los README
```

## Contacto y redes

- **Correo y servicio de envío:** `CONTACTO`, al inicio del script, al final de `src/page.html`. `correo` es mi buzón y `servicio` es la dirección del programa que envía los mensajes del formulario (ver [`correo/README.md`](../correo/README.md)).
- **Redes:** los enlaces del pie, en `src/page.html`. Si cambian, se actualiza también la lista `REDES` al inicio de `build.py`, que es la que leen los buscadores.

## SEO

`build.py` añade a `index.html` lo que leen los buscadores y las redes: título y descripción, dirección canónica, tarjetas para compartir (Open Graph y Twitter) con `assets/img/og.jpg`, y datos estructurados de persona, página de perfil y servicios ofrecidos. También genera `sitemap.xml`.

Si cambia el dominio, se actualiza `URL` al inicio de `build.py`. Si cambian los servicios, se actualiza `SERVICIOS` ahí mismo.

## Cómo está hecho

- **Sin librerías.** Solo HTML, CSS y un script propio. El único movimiento es una entrada suave de cada bloque al desplazarse.
- **Tipografías:** Playfair Display y Montserrat (identidad AKTHAM) e IBM Plex Mono para las etiquetas, desde Google Fonts.
- **Sin JavaScript** el contenido se lee completo; solo el formulario necesita el script para enviar.
- **Movimiento reducido:** si el sistema lo pide (`prefers-reduced-motion`), la página se muestra sin animaciones.
- **Adaptable:** una sola hoja de estilos cubre escritorio y móvil.

## Identidad visual

| Color | HEX | Uso |
| --- | --- | --- |
| Negro Ónix | `#0B0B0C` | Fondo principal y texto |
| Blanco Puro | `#FFFFFF` | Texto sobre oscuro, tarjetas |
| Papel | `#F4F4F5` | Fondo de la sección de servicios |
| Arena | `#F3ECDF` | Tarjeta del servicio aparte |
| Oro Desierto | `#BD9B60` | Acento puntual |
| Verde Señal | `#509E2F` | Acento y botones |
| Verde Bytes | `#19510A` | Sección de contacto y acentos sobre claro |

Los titulares van en Playfair Display y los textos en Montserrat.

## Derechos

El isotipo y la marca AKTHAM, el logo de Bytes Technology y la fotografía son de uso exclusivo de sus titulares. Las tipografías se distribuyen bajo la licencia SIL Open Font License.
