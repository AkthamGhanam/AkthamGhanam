# El sitio de Aktham Ghanam

El sitio publicado en [akthamghanam.github.io/AkthamGhanam](https://akthamghanam.github.io/AkthamGhanam/) es una sola página en HTML, CSS y JavaScript, sin framework y sin dependencias que instalar.

<img src="../assets/readme/sitio.jpg" alt="Sección «Hablemos» del sitio: el formulario de contacto, en una sola pantalla" width="100%">

## Cómo está organizada

Es una marca personal, así que todo va en primera persona y en lo esencial. Después de la portada vienen cinco secciones:

1. **Quién soy.** La frase que me presenta y, al lado, mi historia en cuatro hitos.
2. **Qué hago.** Cuatro problemas que resuelvo, cada uno con lo que dice el cliente y lo que hago yo.
3. **Bytes Technology**, la empresa que dirijo, con ANA AI.
4. **Proyectos.** Un índice con NIVEL, Education, Economía interactiva y WebMaind: qué es cada uno, su reconocimiento y sus enlaces.
5. **Hablemos.** El formulario de contacto. Ocupa exactamente una pantalla.

Abajo queda el **pie de página**, que se revela cuando la sección de contacto se levanta. Ahí están el correo y las redes, cada una con su icono y su usuario.

La página abre con un saludo en varios idiomas y el isotipo, y una cortina que sube para mostrar la portada. Al dejar la portada aparece una barra flotante que marca en qué sección estás (en el teléfono, un menú a pantalla completa). La barra de desplazamiento del navegador va oculta; en su lugar, una línea verde arriba muestra cuánto llevas leído.

## El formulario

Es un formulario clásico: nombre, correo, teléfono y empresa (opcionales), tema y mensaje. Ocupa una sola pantalla, también en el teléfono.

- Cada mensaje llega a mi correo con mi isotipo, el asunto y los datos de quien escribe. De eso se encarga un programa pequeño de Google Apps Script; cómo publicarlo está en [`correo/README.md`](../correo/README.md).
- Mientras ese programa no esté publicado, el formulario abre el correo de quien escribe con el mensaje ya redactado.
- Avisa de los errores mientras la persona escribe y, si el envío falla, conserva lo escrito y ofrece el correo directo.
- Guarda un borrador en el navegador de la persona (`localStorage`) y lo borra al enviar. No sale de su dispositivo.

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
    ├── img/              Fotografía de la portada (recortada, en WebP)
    ├── brand/            Isotipo y patrón AKTHAM, logos de Bytes, favicons
    └── readme/           Capturas que usan los README
```

## Contacto y redes

Están al inicio del script, al final de `src/page.html`. Si alguno queda vacío, la página no lo muestra.

- **`CONTACTO`**, con `correo` (mi buzón, que aparece en el contacto y en el pie) y `servicio` (la dirección del programa que envía los mensajes del formulario; ver [`correo/README.md`](../correo/README.md)).
- **`REDES`**, con la dirección completa de GitHub, YouTube, Instagram, X y Facebook. Aparecen en el pie, cada una con su icono.

Si cambian las redes, se actualiza también la lista `REDES` al inicio de `build.py`, que es la que leen los buscadores.

## SEO

`build.py` añade a `index.html` lo que leen los buscadores y las redes: título y descripción, dirección canónica, tarjetas para compartir (Open Graph y Twitter) con `assets/img/og.jpg`, y datos estructurados de persona y página de perfil. También genera `sitemap.xml`.

Si cambia el dominio, se actualiza `URL` al inicio de `build.py`.

## Cómo está hecho

- **Animaciones:** [GSAP](https://gsap.com/) 3.12 con ScrollTrigger y scroll suave con [Lenis](https://lenis.darkroom.engineering/), cargados desde CDN.
- **Tipografías:** Playfair Display y Montserrat (identidad AKTHAM), IBM Plex Mono para cifras y etiquetas, Archivo e Inter (identidad Bytes), desde Google Fonts.
- **Sin JavaScript** el contenido se sigue leyendo completo. Si las librerías de animación no cargan, el menú y el formulario funcionan igual; solo se pierde el movimiento.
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
