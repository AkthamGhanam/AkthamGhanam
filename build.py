#!/usr/bin/env python3
"""Arma index.html (la página publicada) a partir de src/page.html.

Además del documento completo, añade lo que necesitan los buscadores y las redes:
título y descripción, dirección canónica, tarjetas para compartir, datos estructurados
de persona y perfil (y de preguntas frecuentes, si la página las tiene) y la precarga
de la foto de portada.
"""
import html
import json
import pathlib
import re

URL = 'https://akthamghanam.com/'
TITULO = 'Aktham Ghanam — Diseñador web | Valencia, Venezuela'
DESCRIPCION = ('Aktham Ghanam, diseñador web y CEO de Bytes Technology. Diseño páginas web a medida '
               'desde San Diego, Valencia, Venezuela, para clientes de todo el mundo.')
IMAGEN_ALT = 'Aktham Ghanam, diseñador web y CEO de Bytes Technology'
# Lo que ofrezco, en el orden en que aparece en la página: los dos servicios principales y el que va aparte.
SERVICIOS = [
    ('Páginas web', 'Sitios rápidos y claros, pensados para vender y medirse desde el primer día.'),
    ('Sistemas a la medida', 'Software construido sobre la operación real de cada empresa, con automatización e '
                             'inteligencia artificial cuando hace falta.'),
    ('Análisis económico', 'Revisión de costos, márgenes y precios de un negocio.'),
]
REDES = ['https://github.com/AkthamGhanam', 'https://www.youtube.com/@AkthamGhanam',
         'https://www.instagram.com/aktham.abel', 'https://x.com/AkthamGhanam',
         'https://www.facebook.com/aktham.ghanam.2025/']
IMAGEN = URL + 'assets/img/og.jpg'
AGENDA = 'https://calendar.app.google/tJYMWpSdzHsZG8VPA'
ORG = {
    '@type': 'Organization',
    '@id': URL + '#bytes',
    'name': 'Bytes Technology',
    'foundingDate': '2024',
    'founder': {'@id': URL + '#person'},
}

root = pathlib.Path(__file__).parent
src = (root / 'src' / 'page.html').read_text(encoding='utf-8')
i = src.index('</style>') + len('</style>')
head, body = src[:i], src[i:]
head = re.sub(r'<meta name="claude:viewport-fit-sides"[^>]*>\n', '', head)
head = re.sub(r'<title>.*?</title>\n', '', head, count=1)


def texto(fragmento):
    """Texto plano de un fragmento HTML."""
    return html.unescape(re.sub(r'\s+', ' ', re.sub(r'<[^>]+>', '', fragmento))).strip()


# Las preguntas frecuentes salen de la propia página, para que nunca se desincronicen.
faqs = [
    {'@type': 'Question', 'name': texto(p),
     'acceptedAnswer': {'@type': 'Answer', 'text': texto(r)}}
    for p, r in re.findall(r'<span class="faq-q">(.*?)</span>.*?<div class="resp">(.*?)</div>', body, re.S)
]

datos = {
    '@context': 'https://schema.org',
    '@graph': [
        {'@type': 'WebSite', '@id': URL + '#website', 'url': URL, 'name': 'Aktham Ghanam', 'inLanguage': 'es-VE'},
        {'@type': 'Person', '@id': URL + '#person', 'name': 'Aktham Ghanam', 'url': URL, 'image': IMAGEN,
         'jobTitle': 'Diseñador web y CEO de Bytes Technology', 'description': DESCRIPCION,
         'worksFor': {'@id': URL + '#bytes'},
         'founder': {'@id': URL + '#bytes'},
         'alumniOf': {'@type': 'CollegeOrUniversity', 'name': 'Universidad de Carabobo'},
         'birthPlace': {'@type': 'Place', 'name': 'Valencia, Carabobo, Venezuela'},
         'homeLocation': {'@type': 'Place', 'name': 'San Diego, Valencia, Carabobo, Venezuela'},
         'knowsAbout': ['Páginas web', 'Sistemas a la medida', 'Automatización de procesos',
                        'Inteligencia artificial para empresas', 'Análisis económico para empresas', 'Economía'],
         'makesOffer': [{'@type': 'Offer', 'itemOffered': {'@type': 'Service', 'name': nombre, 'description': detalle,
                                                           'provider': {'@id': URL + '#person'}}}
                        for nombre, detalle in SERVICIOS],
         'award': 'Premio al mejor proyecto usando ElevenLabs, Hackathon ValenValley 2026',
         'sameAs': REDES},
        ORG,
        {'@type': 'ProfilePage', '@id': URL + '#profile', 'url': URL, 'name': TITULO, 'inLanguage': 'es-VE',
         'mainEntity': {'@id': URL + '#person'}, 'isPartOf': {'@id': URL + '#website'}},
        {'@type': 'ProfessionalService', '@id': URL + '#service', 'name': 'Aktham Ghanam — Diseño web',
         'url': URL, 'image': IMAGEN, 'provider': {'@id': URL + '#person'},
         'areaServed': [
             {'@type': 'Place', 'name': 'Todo el mundo'},
             {'@type': 'City', 'name': 'Valencia'},
             {'@type': 'Place', 'name': 'San Diego, Valencia, Carabobo, Venezuela'},
             {'@type': 'AdministrativeArea', 'name': 'Carabobo'},
             {'@type': 'Country', 'name': 'Venezuela'},
         ],
         'address': {
             '@type': 'PostalAddress',
             'addressLocality': 'San Diego, Valencia',
             'addressRegion': 'Carabobo',
             'addressCountry': 'VE',
         },
         'openingHoursSpecification': [{
             '@type': 'OpeningHoursSpecification',
             'dayOfWeek': ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
             'opens': '11:00',
             'closes': '21:00',
         }],
         'potentialAction': {
             '@type': 'ReserveAction',
             'target': {
                 '@type': 'EntryPoint',
                 'urlTemplate': AGENDA,
                 'actionPlatform': [
                     'http://schema.org/DesktopWebPlatform',
                     'http://schema.org/MobileWebPlatform',
                 ],
             },
             'result': {'@type': 'Reservation', 'name': 'Reunión 1:1 por Google Meet'},
         }},
    ],
}
if faqs:
    datos['@graph'].append({'@type': 'FAQPage', '@id': URL + '#faq', 'mainEntity': faqs})

doc = f'''<!DOCTYPE html>
<html lang="es">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>{TITULO}</title>
<meta name="description" content="{DESCRIPCION}">
<meta name="author" content="Aktham Ghanam">
<meta name="robots" content="index, follow, max-image-preview:large">
<link rel="canonical" href="{URL}">
<meta name="theme-color" content="#0B0B0C">
<meta property="og:type" content="profile">
<meta property="profile:first_name" content="Aktham">
<meta property="profile:last_name" content="Ghanam">
<meta property="og:locale" content="es_VE">
<meta name="geo.region" content="VE-G">
<meta name="geo.placename" content="San Diego, Valencia, Venezuela">
<meta property="og:site_name" content="Aktham Ghanam">
<meta property="og:title" content="{TITULO}">
<meta property="og:description" content="{DESCRIPCION}">
<meta property="og:url" content="{URL}">
<meta property="og:image" content="{IMAGEN}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="600">
<meta property="og:image:alt" content="{IMAGEN_ALT}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="{TITULO}">
<meta name="twitter:description" content="{DESCRIPCION}">
<meta name="twitter:image" content="{IMAGEN}">
<meta name="twitter:image:alt" content="{IMAGEN_ALT}">
<link rel="apple-touch-icon" href="assets/brand/apple-touch-icon.png">
<link rel="preload" href="assets/fonts/plus-jakarta-sans-latin-normal-400.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="assets/fonts/montserrat-latin-normal-400.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" as="image" type="image/webp" href="assets/img/aktham-hero-400.webp" media="(max-width:700px)" imagesrcset="assets/img/aktham-hero-400.webp 400w, assets/img/aktham-hero-700.webp 700w" imagesizes="(max-width:560px) 210px, 280px" fetchpriority="high">
<link rel="preload" as="image" type="image/webp" href="assets/img/aktham-hero-700.webp" media="(min-width:701px)" imagesrcset="assets/img/aktham-hero-700.webp 700w, assets/img/aktham-hero-1000.webp 1000w, assets/img/aktham-hero-1200.webp 1200w" imagesizes="340px" fetchpriority="high">
<link rel="preload" href="assets/brand/aktham-patron.svg" as="image" fetchpriority="high">
<link rel="preconnect" href="https://cdnjs.cloudflare.com" crossorigin>
<link rel="preconnect" href="https://unpkg.com" crossorigin>
<link rel="preload" href="https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.5/gsap.min.js" as="script" integrity="sha384-g4NTh/Iv5PPU4xPyhEWqPcwtNXOvdaDI8LLnyYfyNZOjKJeYQyjzQ9X5275eBjpt" crossorigin="anonymous">
<link rel="preload" href="https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.5/ScrollTrigger.min.js" as="script" integrity="sha384-Z3REaz79l2IaAZqJsSABtTbhjgOUYyV3p90XNnAPCSHg3EMTz1fouunq9WZRtj3d" crossorigin="anonymous">
<script type="application/ld+json">{json.dumps(datos, ensure_ascii=False)}</script>
{head.strip()}
</head>
<body>
{body.strip()}
</body>
</html>
'''
(root / 'index.html').write_text(doc, encoding='utf-8')
(root / 'sitemap.xml').write_text(
    '<?xml version="1.0" encoding="UTF-8"?>\n'
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
    f'  <url><loc>{URL}</loc><changefreq>monthly</changefreq><priority>1.0</priority></url>\n'
    '  <url><loc>https://akthamghanam.com/paginas-web-valencia-venezuela/</loc><changefreq>monthly</changefreq><priority>0.8</priority></url>\n'
    '  <url><loc>https://akthamghanam.com/sistemas-a-la-medida/</loc><changefreq>monthly</changefreq><priority>0.8</priority></url>\n'
    '</urlset>\n', encoding='utf-8')
print('index.html', len(doc), 'bytes')
