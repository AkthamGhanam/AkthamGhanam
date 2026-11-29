#!/usr/bin/env python3
"""Arma los documentos completos (listos para subir a un hosting) a partir de las fuentes en src/."""
import pathlib, re
root = pathlib.Path(__file__).parent

# fuente en src/ -> (archivo publicado, color de la barra del navegador)
PAGINAS = {
    'page.html': ('index.html', '#0B0B0C'),
    'propuesta.html': ('propuesta.html', '#020A33'),
}

for fuente, (salida, color) in PAGINAS.items():
    src = (root / 'src' / fuente).read_text(encoding='utf-8')
    i = src.index('</style>') + len('</style>')
    head, body = src[:i], src[i:]
    head = re.sub(r'<meta name="claude:viewport-fit-sides"[^>]*>\n', '', head)
    doc = f'''<!DOCTYPE html>
<html lang="es">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="theme-color" content="{color}">
<link rel="apple-touch-icon" href="assets/brand/apple-touch-icon.png">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
{head.strip()}
</head>
<body>
{body.strip()}
</body>
</html>
'''
    (root / salida).write_text(doc, encoding='utf-8')
    print(salida, len(doc), 'bytes')
