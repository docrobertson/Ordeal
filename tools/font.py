"""Builds the game's pixel font (src/font.b64) from the hand-drawn grid in glyphs.txt. Needs: pip install fonttools"""
import base64, io, pathlib
from fontTools.fontBuilder import FontBuilder
from fontTools.pens.ttGlyphPen import TTGlyphPen
root = pathlib.Path(__file__).resolve().parent
U = 100  # font units per pixel; em = 10 pixels, baseline under row 7
glyphs, lines, i = {}, (root / 'glyphs.txt').read_text().splitlines(), 0
while i < len(lines):
    names = lines[i].split(); i += 1; rows = []
    while i < len(lines) and set(lines[i]) <= set('.# '): rows.append(lines[i].split()); i += 1
    for r in rows: assert len(r) == len(names), (names, r)
    for n, ch in enumerate(names):
        g = [r[n] for r in rows]; assert len({len(x) for x in g}) == 1, (ch, g); glyphs[ch] = g
def draw(g):
    pen = TTGlyphPen(None)
    for y, row in enumerate(g):
        x = 0
        while x < len(row):
            if row[x] == '#':
                e = x
                while e < len(row) and row[e] == '#': e += 1
                t, b = (7 - y) * U, (6 - y) * U
                pen.moveTo((x*U, b)); pen.lineTo((x*U, t)); pen.lineTo((e*U, t)); pen.lineTo((e*U, b)); pen.closePath(); x = e
            else: x += 1
    return pen.glyph()
box = ['######'] + ['#....#'] * 5 + ['######']
table, adv, cmap = {'.notdef': draw(box), 'space': TTGlyphPen(None).glyph()}, {'.notdef': (700, 0), 'space': (400, 0)}, {32: 'space', 160: 'space'}
for ch, g in glyphs.items():
    n = f'u{ord(ch):04X}'; table[n] = draw(g); adv[n] = ((len(g[0]) + 1) * U, 0); cmap[ord(ch)] = n
fb = FontBuilder(1000, isTTF=True); fb.setupGlyphOrder(list(table)); fb.setupCharacterMap(cmap); fb.setupGlyf(table)
fb.setupHorizontalMetrics({n: (a, table[n].xMin if hasattr(table[n], 'xMin') else 0) for n, (a, _) in adv.items()})
fb.setupHorizontalHeader(ascent=850, descent=-250); fb.setupNameTable({'familyName': 'Ordeal Pixel', 'styleName': 'Regular'})
fb.setupOS2(sTypoAscender=850, sTypoDescender=-250, usWinAscent=850, usWinDescent=250); fb.setupPost(keepGlyphNames=False)
fb.font.flavor = 'woff'; o = io.BytesIO(); fb.save(o)
(root.parent / 'src' / 'font.b64').write_text(base64.b64encode(o.getvalue()).decode())
print(len(glyphs), 'glyphs', len(o.getvalue()), 'bytes')
