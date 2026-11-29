<a href="https://akthamghanam.github.io/AkthamGhanam/">
  <img src="assets/readme/portada.jpg" alt="Portada del sitio de Aktham Ghanam: «Resuelvo problemas de empresas uniendo economía y tecnología»" width="100%">
</a>

# Aktham Ghanam

**Economista y solucionador.** Resuelvo problemas de empresas uniendo economía y tecnología. Soy CEO de Bytes Technology.

**[Ver mi sitio](https://akthamghanam.github.io/AkthamGhanam/)** · **[Hablemos](https://akthamghanam.github.io/AkthamGhanam/#contacto)**

## Qué resuelvo

Leo un negocio desde sus números y lo resuelvo con tecnología. Detrás de cada problema de una empresa hay una decisión económica y una oportunidad tecnológica; yo busco las dos y las convierto en una solución que funcione.

| Si te pasa esto | Lo trabajo así |
| --- | --- |
| «Vendo, pero no sé si estoy ganando.» | **Análisis económico.** Costos, márgenes y precios producto por producto, en un tablero que se actualiza solo. |
| «Mi equipo pierde horas en tareas que se repiten.» | **Automatización de procesos.** Mido qué cuesta cada hora perdida y automatizo lo que conviene dejar de hacer a mano. |
| «Mis clientes escriben y nadie responde a tiempo.» | **Inteligencia artificial aplicada.** ANA conversa con los clientes al momento y pasa al equipo lo que requiere una persona. |
| «Quiero crecer, pero no sé por dónde empezar.» | **Estrategia y sistemas a la medida.** Ordeno las opciones por lo que cuestan y lo que devuelven, y diseño el sistema que ese plan necesita. |

## Cómo lo hago

Un ciclo de cinco pasos. La tecnología llega cuando ya sé qué hay que resolver.

1. **Escuchar.** Entiendo cómo opera el negocio y qué le duele antes de proponer nada.
2. **Medir.** Llevo el problema a números: cuánto cuesta hoy y cuánto vale resolverlo.
3. **Diseñar.** La solución más simple que funcione: proceso, personas y la tecnología justa.
4. **Construir.** A producción con el equipo de Bytes, conectada con lo que la empresa ya usa.
5. **Acompañar.** Sigo los números después de entregar y ajusto. Eso me devuelve al primer paso.

## Bytes Technology

Bytes Technology crea soluciones de tecnología para empresas. Yo dirijo la estrategia: qué problemas resolvemos, para quién, y que cada solución se pague sola en el negocio del cliente.

- **ANA.** Una inteligencia artificial que se conecta a las redes sociales, las cámaras y el inventario de un negocio, conversa con sus clientes y se encarga de las tareas que se repiten.
- **Sistemas a la medida.** Software construido sobre la operación real de cada empresa.
- **Páginas web.** Sitios pensados para vender y para medirse.

<img src="assets/readme/bytes.jpg" alt="Sección de Bytes Technology en el sitio: el producto ANA con una conversación de ejemplo" width="100%">

## Hablemos

Si tu empresa tiene un problema que resolver, cuéntamelo en dos líneas desde el [formulario del sitio](https://akthamghanam.github.io/AkthamGhanam/#contacto). Hablas directamente conmigo.

---

## Sobre este repositorio

Aquí vive mi sitio de marca personal, publicado con GitHub Pages en [akthamghanam.github.io/AkthamGhanam](https://akthamghanam.github.io/AkthamGhanam/). Es una sola página en HTML, CSS y JavaScript, sin framework y sin dependencias que instalar.

<img src="assets/readme/resuelvo.jpg" alt="Sección «Qué resuelvo» del sitio: una lista de problemas y el panel que explica cómo se trabaja cada uno" width="100%">

### Cómo se edita

Todo el contenido está en `src/page.html`. Después de cambiarlo, se genera `index.html`, que es el archivo que GitHub Pages publica:

```bash
python3 build.py
```

Para verlo en tu computadora antes de subirlo:

```bash
python3 -m http.server 8000
```

Luego abre `http://localhost:8000` en el navegador.

<details>
<summary><b>Estructura de archivos</b></summary>

```
├── index.html            Página publicada (se genera, no se edita a mano)
├── build.py              Arma index.html a partir de src/page.html
├── src/
│   └── page.html         Fuente de la página: estilos, contenido y animaciones
└── assets/
    ├── img/              Fotografía de la portada (recortada, en WebP)
    ├── brand/            Isotipo y patrón AKTHAM, logos de Bytes, favicons
    └── readme/           Capturas que usa este README
```

</details>

<details>
<summary><b>Datos que faltan por completar</b></summary>

La página marca con una nota «Por completar» cada dato que todavía no está. Se encuentran buscando `class="pend"` en `src/page.html`.

- **Contacto.** Al inicio del script hay un objeto `CONTACTO` con `whatsapp` y `correo`. Al llenarlo aparecen los botones «Enviar por WhatsApp» y «Enviar por correo» con el mensaje ya escrito. El número va solo con dígitos y código de país.
- **Redes.** Los enlaces de YouTube, Instagram, X y Facebook van en las listas de la sección de contacto.
- **Historia, recorrido y participaciones.** Cada nota indica qué dato va en su lugar.

</details>

<details>
<summary><b>Cómo está hecho</b></summary>

- **Animaciones:** [GSAP](https://gsap.com/) 3.12 con ScrollTrigger y scroll suave con [Lenis](https://lenis.darkroom.engineering/), cargados desde CDN.
- **Tipografías:** Playfair Display y Montserrat (identidad AKTHAM), Archivo e Inter (identidad Bytes), desde Google Fonts.
- **Sin JavaScript** el contenido se sigue leyendo completo; las animaciones solo se activan cuando cargan las librerías.
- **Movimiento reducido:** si el sistema lo pide (`prefers-reduced-motion`), la página se muestra sin animaciones.
- **Adaptable:** una sola hoja de estilos cubre escritorio y móvil.

Las secciones tienen cada una su propia mecánica: problemas que se leen como economista y se resuelven con tecnología, un ciclo de método que gira con el scroll, un gráfico de equilibrio que se dibuja al avanzar y un mensaje de contacto que se escribe como una frase.

</details>

<details>
<summary><b>Identidad visual</b></summary>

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

</details>

### Derechos

El isotipo y la marca AKTHAM, el logo de Bytes Technology y la fotografía son de uso exclusivo de sus titulares. Las tipografías se distribuyen bajo la licencia SIL Open Font License.
