# El sitio de Aktham Ghanam

El sitio publicado en [akthamghanam.github.io/AkthamGhanam](https://akthamghanam.github.io/AkthamGhanam/) es una sola página en HTML, CSS y JavaScript, sin framework y sin dependencias que instalar.

<img src="../assets/readme/sitio.jpg" alt="Sección «Qué resuelvo» del sitio: cuatro problemas para elegir y una calculadora que le pone número al elegido" width="100%">

## Cómo está organizada

Es una marca personal, así que todo va en primera persona. Después de la portada vienen siete secciones:

1. **Quién soy.** La frase que me presenta y, al lado, mi historia en cuatro hitos: de Valencia y el primer sistema a los 12 años, a Bytes y la universidad.
2. **Cómo pienso.** El gráfico donde se cruzan economía y tecnología, y los cinco pasos con los que trabajo.
3. **Qué resuelvo.** Cuatro problemas para elegir. Cada uno muestra cómo lo leo y cómo lo resuelvo, y tres traen una calculadora para ponerle número.
4. **Bytes Technology**, la empresa que dirijo, con ANA AI.
5. **Lo que he construido.** NIVEL, Education, Economía interactiva y WebMaind.
6. **Dónde he estado** y a qué aspiro. Credenciales de eventos y conferencias.
7. **Hablemos.** El formulario de contacto y los enlaces directos.

Abajo queda el **pie de página**, que se revela cuando la sección de contacto se levanta.

Al dejar la portada aparece una barra flotante que marca en qué sección estás (en el teléfono, un menú a pantalla completa) y una línea verde arriba que muestra cuánto llevas leído.

## El formulario

No hay servidor. El mensaje se arma en la página y sale por WhatsApp o por correo, desde la cuenta de quien escribe.

- Son cuatro pasos en una sola pantalla: de qué quieres hablar, el mensaje, quién eres y por dónde te respondo. Cada paso se marca al completarse.
- Solo pide el dato que hace falta: el número si la respuesta va por WhatsApp o llamada, el correo si va por correo.
- En escritorio, a la izquierda se ve el mensaje armándose tal como me va a llegar, con lo que aún falta.
- Un solo botón envía: abre WhatsApp o el correo con el mensaje ya escrito.
- Guarda un borrador en el navegador de la persona (`localStorage`) y lo borra al enviar. No sale de su dispositivo.
- Si alguien llega desde la calculadora, el cálculo viaja dentro del mensaje.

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

- **`CONTACTO`**, con `whatsapp` (solo dígitos, con código de país), `whatsappVisible` (como se lee en pantalla) y `correo`. De ahí salen el envío del formulario y los enlaces directos.
- **`REDES`**, con la dirección completa de GitHub, YouTube, Instagram, X y Facebook. Aparecen en el contacto y en el pie.

Si cambian las redes, se actualiza también la lista `REDES` al inicio de `build.py`, que es la que leen los buscadores.

## SEO

`build.py` añade a `index.html` lo que leen los buscadores y las redes: título y descripción, dirección canónica, tarjetas para compartir (Open Graph y Twitter) con `assets/img/og.jpg`, y datos estructurados de persona y página de perfil. También genera `sitemap.xml`.

Si cambia el dominio, se actualiza `URL` al inicio de `build.py`.

## Cómo está hecho

- **Animaciones:** [GSAP](https://gsap.com/) 3.12 con ScrollTrigger y scroll suave con [Lenis](https://lenis.darkroom.engineering/), cargados desde CDN.
- **Tipografías:** Playfair Display y Montserrat (identidad AKTHAM), IBM Plex Mono para cifras y etiquetas, Archivo e Inter (identidad Bytes), desde Google Fonts.
- **Sin JavaScript** el contenido se sigue leyendo completo. Si las librerías de animación no cargan, el menú, la calculadora y el formulario funcionan igual; solo se pierde el movimiento.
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
