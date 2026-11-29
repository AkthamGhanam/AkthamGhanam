#!/usr/bin/env python3
"""Arma index.html (documento completo, listo para subir a un hosting) a partir de src/page.html."""
import pathlib, re
root = pathlib.Path(__file__).parent
src = (root / 'src' / 'page.html').read_text(encoding='utf-8')
i = src.index('</style>') + len('</style>')
head, body = src[:i], src[i:]
head = re.sub(r'<meta name="claude:viewport-fit-sides"[^>]*>\n', '', head)
doc = f'''<!DOCTYPE html>
<html lang="es">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="theme-color" content="#0B0B0C">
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
(root / 'index.html').write_text(doc, encoding='utf-8')
print('index.html', len(doc), 'bytes')
