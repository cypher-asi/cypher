import cairo, ctypes, sys, bisect, multiprocessing as mp
from math import pi, sin, cos
from pathlib import Path
fc = ctypes.CDLL("libfontconfig.so.1")
for font in Path("fonts").glob("*.ttf"):
    assert fc.FcConfigAppFontAddFile(None, bytes(font.resolve()))
cuts = list(map(int, Path("cuts.txt").read_text().split()))
script = Path("script.txt").read_text().splitlines()
assert len(cuts) == len(script) + 1
out = Path(sys.argv[1])
out.mkdir(exist_ok=True)
preview = "preview" in sys.argv
G = "f2e4c4"
W = "e6e8eb"
B = "09090b"
M = "a3a4ab"
R = "49494f"
H = "302d26"
E = "ff8686"
P = "131316"
mono = "JetBrains Mono"
head = "Albert Sans"


def color(h, a=1):
    c.set_source_rgba(*(v / 255 for v in bytes.fromhex(h)), a)


def ease(x):
    x = max(0, min(1, x))
    return x * x * (3 - 2 * x)


def ramp(start, d=0.5):
    return ease((t - start) / d)


def mix(x, y, p):
    return x + (y - x) * p


def text(s, x, y, size=36, h=W, font=mono, a=1, bold=False):
    if a <= 0:
        return
    c.select_font_face(font, 0, int(bold))
    c.set_font_size(size)
    l, b, w, ht, *_ = c.text_extents(s)
    assert x - w / 2 > 28 and x + w / 2 < 1892 and y + ht / 2 < 1050, (s, x, y, w)
    color(h, a)
    c.move_to(x - l - w / 2, y + size * 0.35)
    c.show_text(s)


def line(x, y, X, Y, h=R, width=2, a=1):
    color(h, a)
    c.set_line_width(width)
    c.move_to(x, y)
    c.line_to(X, Y)
    c.stroke()


def box(x, y, w, h, stroke=R, fill=P, a=1, r=13):
    c.new_sub_path()
    for i, (dx, dy) in enumerate(((1, -1), (1, 1), (-1, 1), (-1, -1))):
        c.arc(
            x + dx * (w / 2 - r), y + dy * (h / 2 - r), r, (i - 1) * pi / 2, i * pi / 2
        )
    c.close_path()
    color(fill, a)
    c.fill_preserve()
    color(stroke, a)
    c.set_line_width(2)
    c.stroke()


def dot(x, y, r, h=G, a=1):
    color(h, a)
    c.arc(x, y, r, 0, 2 * pi)
    c.fill()


# Display helpers and caption layout adapted from film.py.
lanes = [(side, (j - 3.5) * 72, n) for side, bank in (
    (-1, [1, 2, 3, 0, 4, 5, 6, 7]), (1, [8, 9, 10, 11, 15, 12, 13, 14])
) for j, n in enumerate(bank)]
assert sorted(n for _, _, n in lanes) == list(range(16))
for _, _, n in lanes:
    assert [k for k in range(16) if n ^ k == 13] == [n ^ 13]


def glow(x, y, radius, opacity):
    g = cairo.RadialGradient(x, y, 0, x, y, radius)
    for r, a in [(0, 1), (.28, .34), (1, 0)]:
        g.add_color_stop_rgba(r, 1, .73, .34, opacity * a)
    c.set_source(g)
    c.rectangle(x-radius, y-radius, radius*2, radius*2)
    c.fill()


def scene():
    lift = ramp(9.86, .80)
    labels = ramp(10.66, .09)
    focus = 0 if t < 9 else 15
    angle = (1 if focus else -1) * (1-lift) * pi/2
    pitch = mix(.21, pi/2, lift)
    distance = mix(855 - 304 * (t-8 if t < 9 else t-9), 1100, lift)

    def project(x, y, z=0):
        u = x*cos(angle) - y*sin(angle)
        v = x*sin(angle) + y*cos(angle)
        depth = distance - v*cos(pitch) - z*sin(pitch)
        if depth < 80:
            return None
        k = 1100 / depth
        return 960 + u*k, mix(415, 540, lift) + (v*sin(pitch)-z*cos(pitch))*k, k

    c.save()
    c.rectangle(0, 205, 1920, 662)
    c.clip()
    glow(960, 450, 730, .13)
    for a in range(-900, 901, 60):
        for b in range(-900, 901, 60):
            p = project(a, b, -5)
            if p and 0 < p[0] < 1920:
                dot(*p[:2], min(3, p[2]), G, .22)

    for side, y, n in lanes:
        power = 1 if n == focus else mix(.24, 1, lift)

        def rail(q, offset=0, height=3):
            return project(side*(500-375*q), y*(1-.87*ease(q))+offset, height)

        for offset, height, width, h, opacity in [
            (0, 0, 18, 'b0803d', .13), (0, 1, 8, '382915', 1),
            (-4, 4, 1, G, .65), (4, 4, 1, G, .65), (0, 4, 2, 'fbc877', .9)
        ]:
            last = None
            for j in range(41):
                p = rail(j/40, offset, height)
                if last and p:
                    line(*last[:2], *p[:2], h, width*p[2], power*opacity)
                last = p
        for j, bit in enumerate(f'{n^13:04b}'):
            p = rail(.08+j*.16, -15, 6)
            if p and 80 < p[0] < 1840 and 180 < p[1] < 850:
                text(bit, *p[:2], min(54, 13*p[2]), G, mono, power*(1-lift))
        p = rail(((t-8)*2.4 + n*.13) % 1, 0, 7)
        if p:
            x, v, k = p
            glow(x, v, 29*k, power)
            dot(x, v, 4*k, 'fff6de', power)

    # Front-facing raised cells keep the ciphertext legible during the crane.
    y = mix(365, 540, lift)
    glow(960, y, 226, .32)
    for j, bit in enumerate('1101'):
        x = 960 + (j-1.5)*70
        box(x, y+8, 64, 88, '866739', '574329', 1, 8)
        box(x, y, 64, 88, G, H, 1, 8)
        text(bit, x, y, 52, W)
    text('SERVER', 960, y-82, 28, G)
    if labels:
        for side, v, n in lanes:
            x, y = 960+side*674, 540+v
            box(x, y, 348, 59, '937952', P, labels, 9)
            text(f'{n:04b}', x-88, y, 38, W, mono, labels)
            text(f'{n^13:04b}', x+88, y, 38, G, mono, labels)
            if v == -252:
                text('MESSAGE', x-88, 230, 26, W, mono, labels)
                text('KEY', x+88, 230, 26, G, mono, labels)
    a = 1-ramp(9.88, .17)
    if a:
        box(960, 747, 614, 144, '947953', P, a)
        for x, n, title, h in [(770, focus, 'MESSAGE', W), (1150, focus^13, 'KEY', G)]:
            text(title, x, 711, 24, h, mono, a)
            text(f'{n:04b}', x, 769, 62, h, mono, a)
        text('XOR', 960, 765, 34, M, mono, a)
    c.restore()

def frame(f):
    global c, t
    path = out / f"{f:05d}.png"
    if path.exists():
        return
    i = bisect.bisect_right(cuts, f) - 1
    t = i + (f - cuts[i]) / (cuts[i + 1] - cuts[i])
    scale = 0.5 if preview else 1
    surf = cairo.ImageSurface(cairo.FORMAT_RGB24, int(1920 * scale), int(1080 * scale))
    c = cairo.Context(surf)
    c.scale(scale, scale)
    color(B)
    c.paint()
    box(116, 78, 71, 71, "000000", "000000")
    text("/", 104, 78, 43, G, mono, 1, True)
    text("C", 130, 78, 48, W, mono, 1, True)
    text("Cypher Research", 338, 78, 38, W, head, 1, True)
    text('OBSERVER', 1635, 78, 30, G)
    title = 'What can the server learn?' if i < 10 else 'One ciphertext, sixteen explanations'
    text(title, 960, 163, 59, G, head, 1, True)
    scene()
    line(87, 879, 1833, 879, R)
    line(87, 879, 87 + 1746 * f / cuts[-1], 879, G, 3)
    s = script[i]
    mid = min(
        (j for j, v in enumerate(s) if v == " "), key=lambda j: abs(j - len(s) / 2)
    )
    lines = [s] if len(s) < 64 else [s[:mid], s[mid + 1 :]]
    for j, l in enumerate(lines):
        text(l, 960, 962 + (j - (len(lines) - 1) / 2) * 57, 45, W, "Inter")
    tmp = path.with_suffix('.part')
    surf.write_to_png(str(tmp))
    tmp.replace(path)


if __name__ == '__main__':
    frames = range(cuts[8], cuts[11], 12 if preview else 1)
    with mp.get_context('fork').Pool(6) as pool:
        pool.map(frame, frames)
