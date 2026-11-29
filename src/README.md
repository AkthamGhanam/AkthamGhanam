# El sitio de Aktham Ghanam

El sitio publicado en [akthamghanam.github.io/AkthamGhanam](https://akthamghanam.github.io/AkthamGhanam/) es una sola página en HTML, CSS y JavaScript, sin framework y sin dependencias que instalar.

<img src="../assets/readme/sitio.jpg" alt="Sección «Lo que creo» del sitio: cuatro ideas que no negocio" width="100%">

## Cómo está organizada

Es una marca personal, así que todo va en primera persona. Después de la portada vienen:

1. **Quién soy** y lo que creo: cuatro ideas que guían cómo trabajo.
2. **Mi historia.** De Valencia y el primer sistema a los 12 años, a Bytes y la universidad.
3. **Cómo pienso.** El gráfico donde se cruzan economía y tecnología.
4. **Así leo un problema.** Cuatro ejemplos, leídos como economista y resueltos con tecnología.
5. **Mi primera pregunta.** Una calculadora para ponerle número a un problema.
6. **Cómo trabajo.** Cinco pasos.
7. **Lo que he construido.** ANA AI, NIVEL, Education, Economía interactiva y WebMaind.
8. **Bytes Technology**, la empresa que dirijo.
9. **En qué he participado.** Credenciales de eventos y conferencias.
10. **A qué aspiro** y qué hago hoy para lograrlo.
11. **Hablemos.** Un formulario con los datos de la persona, de qué quiere hablar y cómo prefiere que le respondan.
12. **Pie de página.** Queda debajo y se revela cuando la sección de contacto se levanta.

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

- **`CONTACTO`**, con `whatsapp` (solo dígitos, con código de país), `whatsappVisible` (como se lee en pantalla) y `correo`. De ahí salen los botones «Enviar por WhatsApp» y «Enviar por correo» del formulario.
- **`REDES`**, con la dirección completa de GitHub, YouTube, Instagram, X y Facebook. Aparecen en el contacto y en el pie.

Si cambian las redes, se actualiza también la lista `REDES` al inicio de `build.py`, que es la que leen los buscadores.

## SEO

`build.py` añade a `index.html` lo que leen los buscadores y las redes: título y descripción, dirección canónica, tarjetas para compartir (Open Graph y Twitter) con `assets/img/og.jpg`, y datos estructurados de persona y página de perfil. También genera `sitemap.xml`.

Si cambia el dominio, se actualiza `URL` al inicio de `build.py`.

## Cómo está hecho

- **Animaciones:** [GSAP](https://gsap.com/) 3.12 con ScrollTrigger y scroll suave con [Lenis](https://lenis.darkroom.engineering/), cargados desde CDN.
- **Tipografías:** Playfair Display y Montserrat (identidad AKTHAM), IBM Plex Mono para cifras y etiquetas, Archivo e Inter (identidad Bytes), desde Google Fonts.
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
