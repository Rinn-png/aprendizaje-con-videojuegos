#!/usr/bin/env python3
"""pixel_art.py · genera la ilustración de la portada (heroe.svg)

La escena del inicio no es una imagen descargada: se dibuja con código.
Cada personaje u objeto es un "mapa" de texto donde cada letra es un color
(k = contorno, c = gorra, s = piel, t = playera...). La función pixel()
recorre el mapa y crea rectángulos SVG; une los píxeles seguidos del mismo
color en un solo rectángulo para que el archivo pese menos.

Uso:  python3 herramientas/pixel_art.py  ->  crea heroe.svg en la carpeta actual
El SVG resultante se pegó dentro de <figure class="hero-fig"> en index.html.
"""

K = "#1b1b2f"
PALETAS = {
    "chico": {"k": K, "c": "#e0301e", "h": "#4a2c1a", "s": "#f3b58c", "b": "#f6a821", "t": "#17a189", "p": "#33354a", "w": "#ffffff", "e": K},
    "moneda": {"k": K, "y": "#fcbc3c", "o": "#d98a12", "W": "#fff3b0"},
    "bloque": {"k": K, "y": "#2f6fe4", "l": "#7fb0ff", "d": "#1c3f99", "w": "#ffffff"},
    "libro": {"k": K, "w": "#ffffff", "l": "#9aa7c7", "c": "#e0301e"},
}
CHICO = [
    "....kkkkkk....",
    "...kcccccck...",
    "..kcccccccck..",
    "..kccccccccckk",
    "..khhkkkkkkkk.",
    "..khhssssssk..",
    ".kbhsssskssk..",
    ".kbhssssssssk.",
    ".kbbkssssskk..",
    ".kbbkkttttk...",
    "kbbbktttttttk.",
    "kbbbkttttttssk",
    "kbbbktttttkkk.",
    ".kkkkpppppk...",
    "...kppkkppk...",
    "..kppk..kppk..",
    ".kwwk....kwwk.",
    ".kkkk....kkkk.",
]
MONEDA = ["..kkkk..", ".kyyyyk.", "kyyWyyok", "kyWyyyok", "kyWyyyok", "kyyyyook", ".kyoook.", "..kkkk.."]
BLOQUE = [
    "kkkkkkkkkkkkkkkk",
    "klllllllllllllyk",
    "kldyyyyyyyyyydyk",
    "klyyyywwwwyyyyyk",
    "klyyywwddwwyyyyk",
    "klyyywwdyywwyyyk",
    "klyyyddyyywwdyyk",
    "klyyyyyyywwwdyyk",
    "klyyyyyywwwddyyk",
    "klyyyyyywwdyyyyk",
    "klyyyyyyyddyyyyk",
    "klyyyyyywwyyyyyk",
    "klyyyyyywwdyyyyk",
    "kldyyyyyyddyydyk",
    "kddddddddddddddk",
    "kkkkkkkkkkkkkkkk",
]
LIBRO = [".kkkk..kkkk.", "kwwwwkkwwwwk", "kwllwkkwllwk", "kwwwwkkwwwwk", "kwllwkkwllwk", "kwwwwkkwwwwk", "kwllwkkwllwk", "kwwwwkkwwwwk", "kcccckkcccck", ".kkkkkkkkkk."]


def pixel(mapa, pal, x, y, s, extra=""):
    """Convierte un mapa de caracteres en rectángulos (une tramos horizontales)."""
    rects = []
    for fila, linea in enumerate(mapa):
        col = 0
        while col < len(linea):
            ch = linea[col]
            if ch in pal:
                fin = col
                while fin + 1 < len(linea) and linea[fin + 1] == ch:
                    fin += 1
                rects.append(f'<rect x="{x + col * s}" y="{y + fila * s}" width="{(fin - col + 1) * s}" height="{s}" fill="{pal[ch]}"/>')
                col = fin + 1
            else:
                col += 1
    return f'<g shape-rendering="crispEdges"{extra}>' + "".join(rects) + "</g>"


def etiqueta(x, y, texto, lx, ly, ancho=None):
    w = ancho or (len(texto) * 8.6 + 22)
    return (f'<g class="etiqueta"><path d="M{x + w / 2:.0f} {y + 30} L{lx} {ly}" stroke="{K}" stroke-width="2.5" stroke-dasharray="4 4"/>'
            f'<rect x="{x}" y="{y}" width="{w:.0f}" height="30" rx="7" fill="#ffffff" stroke="{K}" stroke-width="2.5"/>'
            f'<text x="{x + w / 2:.0f}" y="{y + 20.5}" text-anchor="middle" font-family="Pixelify Sans, Courier New, monospace" font-weight="700" font-size="16" fill="{K}">{texto}</text></g>')


def nube(cx, cy, e=1.0):
    return (f'<g transform="translate({cx} {cy}) scale({e})">'
            '<path d="M-58 14c-14 0-20-20-4-26 2-16 24-22 34-10 8-16 36-14 40 4 16-2 24 18 10 26-4 4-8 6-14 6z" fill="var(--nube)"/>'
            '<path d="M-58 14h66c6 0 10-2 14-6-30 4-60 4-84 0 0 4 2 6 4 6z" fill="#c9dcef" opacity=".7"/></g>')


def heroe():
    s = []
    s.append('<svg viewBox="0 0 600 440" role="img" aria-labelledby="heroe-t" xmlns="http://www.w3.org/2000/svg">')
    s.append('<title id="heroe-t">Escena de videojuego de plataformas: un estudiante salta y golpea un bloque de reto del que sale un libro; a la derecha hay monedas de recompensa y una bandera de meta.</title>')
    s.append('<defs><linearGradient id="g-cielo" x1="0" y1="0" x2="0" y2="1"><stop offset="0" style="stop-color:var(--cielo1)"/><stop offset="1" style="stop-color:var(--cielo2)"/></linearGradient>'
             '<pattern id="p-lad" width="48" height="24" patternUnits="userSpaceOnUse"><rect width="48" height="24" style="fill:var(--ladrillo)"/>'
             '<rect y="0" width="48" height="3" style="fill:var(--ladrillo-l)"/><rect y="12" width="48" height="3" style="fill:var(--ladrillo-l)"/>'
             '<rect y="10" width="48" height="2" style="fill:var(--ladrillo-d)"/><rect y="22" width="48" height="2" style="fill:var(--ladrillo-d)"/>'
             '<rect x="44" y="0" width="2" height="10" style="fill:var(--ladrillo-d)"/><rect x="20" y="12" width="2" height="10" style="fill:var(--ladrillo-d)"/></pattern></defs>')
    s.append('<rect width="600" height="440" fill="url(#g-cielo)"/>')
    # sol o luna
    s.append('<circle cx="512" cy="78" r="44" fill="#fff6c9" opacity=".35"/><circle cx="512" cy="78" r="30" fill="#fff3b0"/>')
    s.append(nube(120, 74, 1.1) + nube(400, 120, .85))
    # colinas: lejana y cercana con luz desde la izquierda
    s.append('<path d="M-10 380 C 60 250, 170 250, 250 380 Z" style="fill:var(--colina1)"/>')
    s.append('<path d="M330 380 C 400 230, 520 220, 610 330 L610 380 Z" style="fill:var(--colina1)"/>')
    s.append('<path d="M120 380 C 190 300, 290 300, 360 380 Z" style="fill:var(--colina2)"/>')
    s.append('<path d="M150 360 C 190 318, 230 310, 262 318" fill="none" stroke="#ffffff" stroke-opacity=".35" stroke-width="5" stroke-linecap="round"/>')
    # suelo
    s.append(f'<rect x="0" y="376" width="600" height="64" fill="url(#p-lad)"/><rect x="0" y="373" width="600" height="4" fill="{K}"/>')
    # plataforma: ladrillos + bloque de reto
    for bx in (168, 216, 312):
        s.append(f'<rect x="{bx}" y="184" width="48" height="48" fill="url(#p-lad)" stroke="{K}" stroke-width="3"/>')
    s.append(pixel(BLOQUE, PALETAS["bloque"], 264, 184, 3))
    s.append(f'<rect x="168" y="232" width="192" height="8" fill="{K}" opacity=".18"/>')
    # libro que sale del bloque
    s.append('<g class="flota">' + pixel(LIBRO, PALETAS["libro"], 270, 128, 3) +
             '<path d="M262 128 l-8 -8 M318 128 l8 -8 M288 116 v-10" stroke="#ffffff" stroke-width="4" stroke-linecap="square"/></g>')
    # sombra plana del personaje y personaje saltando
    s.append(f'<ellipse cx="290" cy="372" rx="30" ry="6" fill="{K}" opacity=".22"/>')
    s.append('<g class="salta">' + pixel(CHICO, PALETAS["chico"], 258, 246, 4.5) + "</g>")
    # monedas
    for (cx, cy) in ((404, 236), (446, 214), (488, 236)):
        s.append('<g class="flota">' + pixel(MONEDA, PALETAS["moneda"], cx, cy, 3.5) + "</g>")
    s.append(f'<text x="446" y="198" text-anchor="middle" font-family="Pixelify Sans, Courier New, monospace" font-weight="700" font-size="18" fill="#ffffff" stroke="{K}" stroke-width="4" paint-order="stroke">+10 XP</text>')
    # bandera de meta
    s.append(f'<rect x="540" y="352" width="40" height="24" fill="url(#p-lad)" stroke="{K}" stroke-width="3"/>')
    s.append(f'<rect x="556" y="176" width="8" height="176" fill="#e9eef2" stroke="{K}" stroke-width="2.5"/>')
    s.append(f'<circle cx="560" cy="172" r="8" fill="#fcbc3c" stroke="{K}" stroke-width="2.5"/>')
    s.append(f'<path d="M556 184 L512 200 L556 216 Z" style="fill:var(--acento)" stroke="{K}" stroke-width="2.5" stroke-linejoin="round"/>')
    # etiquetas en su lugar
    s.append(etiqueta(132, 70, "Aprendizaje", 270, 134))
    s.append(etiqueta(338, 150, "Reto", 310, 192, 66))
    s.append(etiqueta(120, 268, "Acción", 258, 290, 84))
    s.append(etiqueta(392, 282, "Recompensa", 440, 250))
    s.append(etiqueta(470, 226, "Meta", 520, 204, 64))
    s.append("</svg>")
    return "".join(s)


if __name__ == "__main__":
    with open("heroe.svg", "w", encoding="utf-8") as f:
        f.write(heroe())
    print("heroe.svg creado")
