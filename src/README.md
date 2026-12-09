# El sitio de Aktham Ghanam

El sitio publicado en [akthamghanam.github.io/AkthamGhanam](https://akthamghanam.github.io/AkthamGhanam/) es una sola página en HTML, CSS y JavaScript, sin framework y sin dependencias que instalar.

<img src="../assets/readme/sitio.jpg" alt="Sección «Servicios» del sitio: páginas web y sistemas a la medida, cada uno con su gráfico animado" width="100%">

## Cómo está organizada

Presenta lo que ofrezco: páginas web y sistemas para empresas. Después de la portada vienen cinco secciones:

1. **Servicios.** Los dos principales, **páginas web** y **sistemas a la medida**, cada uno con un gráfico que se arma solo (una página que se construye, un panel con sus barras). Debajo, como **servicio aparte**, el **análisis económico**, con una gráfica de punto de equilibrio que se traza al llegar. Cada servicio lleva al formulario con su tema ya elegido.
2. **Bytes Technology**, la empresa que dirijo como CEO: mi rol, lo que hacemos, de dónde somos y ANA AI.
3. **Muestras.** Capturas de seis trabajos publicados, cada una con su enlace para abrirlo, y un índice con NIVEL, ANA AI y Education.
4. **Cifras y proceso.** Cuatro datos que cuentan hasta su valor y los cinco pasos de cómo trabajo, que se encienden con el scroll.
5. **Hablemos.** El formulario de contacto. Ocupa una pantalla.

Abajo queda el **pie de página**, que se revela cuando la sección de contacto se levanta. Ahí están el correo y las redes, cada una con su icono y su usuario.

La página abre con un saludo en varios idiomas y el isotipo, y una cortina que sube para mostrar la portada. Al dejar la portada aparece una barra flotante que marca en qué sección estás (en el teléfono, un menú a pantalla completa). La barra de desplazamiento del navegador va oculta.

## Las muestras

Cada muestra es una captura en `assets/muestras/` (1200 × 750, en WebP) y un bloque `<li>` en la lista `#galeria` de `src/page.html`, con el nombre, el tipo y el enlace al sitio. Para añadir o quitar una, se añade o se quita su bloque y su imagen.

Los gráficos de los servicios son dibujos de ejemplo hechos con HTML y SVG, no capturas ni datos de clientes.

## El formulario

Pide nombre, correo, teléfono (opcional), qué necesita la persona y su mensaje. Ocupa una sola pantalla, también en el teléfono.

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
    ├── muestras/         Capturas de los trabajos publicados
    ├── brand/            Isotipo y patrón AKTHAM, logos de Bytes, favicons
    └── readme/           Capturas que usan los README
```

## Contacto y redes

- **Correo y servicio de envío:** `CONTACTO`, al inicio del script, al final de `src/page.html`. `correo` es mi buzón y `servicio` es la dirección del programa que envía los mensajes del formulario (ver [`correo/README.md`](../correo/README.md)).
- **Redes:** `REDES`, justo debajo de `CONTACTO`, con la dirección completa de cada una. Aparecen en el pie con su icono; las que queden vacías no se muestran. Si cambian, se actualiza también la lista `REDES` al inicio de `build.py`, que es la que leen los buscadores.

## SEO

`build.py` añade a `index.html` lo que leen los buscadores y las redes: título y descripción, dirección canónica, tarjetas para compartir (Open Graph y Twitter) con `assets/img/og.jpg`, y datos estructurados de persona, página de perfil y servicios ofrecidos. También genera `sitemap.xml`.

Si cambia el dominio, se actualiza `URL` al inicio de `build.py`. Si cambian los servicios, se actualiza `SERVICIOS` ahí mismo.

## Cómo está hecho

- **Animaciones:** [GSAP](https://gsap.com/) 3.12 con ScrollTrigger y scroll suave con [Lenis](https://lenis.darkroom.engineering/), cargados desde CDN.
- **Tipografías:** Playfair Display y Montserrat (identidad AKTHAM), IBM Plex Mono para cifras y etiquetas, Archivo e Inter (identidad Bytes), desde Google Fonts.
- **Sin JavaScript** el contenido se sigue leyendo completo. Si las librerías de animación no cargan, el menú y el formulario funcionan igual; solo se pierde el movimiento.
- **Movimiento reducido:** si el sistema lo pide (`prefers-reduced-motion`), la página se muestra sin animaciones y con los gráficos ya armados.
- **Adaptable:** una sola hoja de estilos cubre escritorio y móvil.

## Identidad visual

| Color | HEX | Uso |
| --- | --- | --- |
| Negro Ónix | `#0B0B0C` | Fondo principal y texto |
| Blanco Puro | `#FFFFFF` | Texto sobre oscuro, tarjetas |
| Papel | `#F4F4F5` | Fondo de la sección de servicios |
| Grafito | `#2A2A2D` | Apoyo sobre negro |
| Arena | `#F3ECDF` | Tarjeta del servicio aparte |
| Oro Desierto | `#BD9B60` | Acento puntual |
| Verde Señal | `#509E2F` | Acento y botones |
| Verde Bytes | `#19510A` | Sección de Bytes y de contacto, fondo de los gráficos y acentos sobre claro |
| Carbón | `#101820` | Sección de Bytes Technology |
| Verde Niebla | `#E8F0E4` | Fondo de la sección de Bytes |

Los titulares van en Playfair Display y los textos en Montserrat. La sección de Bytes usa Archivo e Inter, como indica su manual de marca.

## Derechos

El isotipo y la marca AKTHAM, el logo de Bytes Technology y la fotografía son de uso exclusivo de sus titulares. Las tipografías se distribuyen bajo la licencia SIL Open Font License.
