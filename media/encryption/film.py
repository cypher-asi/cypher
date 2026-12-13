import cairo, ctypes, sys, bisect, multiprocessing as mp
from math import pi, sin, cos
from pathlib import Path
from PIL import Image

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


def chip(s, x, y, w=300, h=G, a=1):
    box(x, y, w, 76, h, H if h == G else P, a)
    text(s, x, y, 34, h, mono, a)


def bit(n, x, y, size=118, key=False, a=1, active=0):
    box(x, y, size, size, G if key or active > 0.4 else R, H if key else P, a)
    if active:
        box(x, y, size, size, G, G, a * active * 0.22)
    text(str(n), x, y, size * 0.61, G if key else W, mono, a, True)


def row(n, y, size=114, x=960, a=1):
    for j, b in enumerate(f"{n:04b}"):
        bit(b, x + (j - 1.5) * size * 1.26, y, size, False, a)


def switches():
    back = t >= 16
    u = t - 16 if back else t - 2
    m = 13 if back else 11
    leave = ramp(7.15, 0.78) if not back else ramp(18, 0.68)
    alpha = 1 - leave
    entry = ramp(2, 0.46) if not back else ramp(16, 0.48)
    k = ramp(16.25, 0.54) if back else ramp(3, 0.7)
    text("Ciphertext" if back else "Message", 427, 339, 42, W, "Inter", alpha * entry)
    text("Same key" if back else "Secret key", 427, 524, 42, G, "Inter", alpha * k)
    text("XOR", 622, 524, 32, G, mono, alpha * k)
    line(655, 620, 1265, 620, G, 2, alpha * k)
    for j in range(4):
        x = 960 + (j - 1.5) * 143.64
        v = m >> (3 - j) & 1
        key = 6 >> (3 - j) & 1
        p = ramp((17.04 + 0.18 * j if back else [4.07, 5.04, 5.48, 4.34][j]), 0.36)
        wave = sin(pi * p)
        hot = sin(pi * ramp(6.02 + 0.19 * j, 0.39))
        if p > 0 and leave < 1:
            line(x, 339, x, 724, G, 3, alpha * 0.45)
        bit(
            v,
            x,
            339 + (1 - entry) * (175 if back else 60),
            114,
            False,
            (1 if back else entry) * alpha,
            hot,
        )
        bit(key, x, 524 - 46 * (1 - k), 114, True, k * alpha, hot)
        if p > 0:
            y = mix(339, 724, p) - 210 * leave
            bit(
                v ^ (key if p > 0.5 else 0),
                x + wave * 13,
                y,
                114,
                False,
                min(1, p * 6) * (alpha if back else 1),
                wave + hot,
            )
        if not back:
            text(
                "flip" if key else "keep",
                x,
                827,
                32,
                G,
                mono,
                alpha * ramp(4 + 0.4 * key, 0.4),
            )
    text(
        "Message" if back else "Ciphertext",
        427,
        724,
        42,
        W,
        "Inter",
        alpha * ramp(17.2 if back else 4.1),
    )
    if not back:
        text("SERVER", 960, 392, 33, G, mono, leave)
        text("0   →   keep", 1510, 409, 35, G, mono, ramp(4, 0.25) * alpha)
        text("1   →   flip", 1510, 543, 35, G, mono, ramp(4.44, 0.25) * alpha)
    else:
        for j in range(8):
            q = ramp(18 + j * 0.045, 0.48)
            if q:
                y = 355 + j * 62
                for i in range(16):
                    x = 445 + i * 69
                    box(x, y, 54, 40, R, P, q, 6)
                    box(x, y, 54, 40, G, H, q * ramp(18.36 + i * 0.02, 0.25), 6)
        text("1 GB  text", 227, 531, 33, W, mono, leave)
        text("1 GB  pad", 1696, 531, 33, G, mono, leave)


def fan():
    # One path for every possible input; ciphertext stays fixed at the hub.
    close = ramp(15.45, 0.55)
    shrink = ramp(8, 0.6)
    for n in range(16):
        side = -1 if n < 8 else 1
        j = n % 8
        y = 299 + j * 76
        start = (
            8
            if n == 0
            else 9 if n == 15 else 10 + 0.065 * abs(j - 3) + 0.1 * (side > 0)
        )
        p = ramp(start, 0.55) * (1 - close)
        if not p:
            continue
        x = 960 + side * 320
        selected = (t >= 15.05 and n == 11) or (t < 10 and n == (0 if t < 9 else 15))
        a = p * (0.25 if t >= 15.05 and n != 11 else 1)
        color(G if selected else R, a)
        c.set_line_width(4 if selected else 2)
        c.move_to(960 + side * 165, 514)
        c.curve_to(x, 514, x, y, x + side * 188, y)
        c.stroke()
        z = ((t - start) * 0.79) % 1
        if t < 15 or selected:
            dot(
                960 + side * (165 * (1 - z) ** 3 + 960 * z * (1 - z) + 508 * z**3),
                514 + (y - 514) * ease(z),
                6,
                G,
                a,
            )
        xx = 960 + side * (510 + 145 * p)
        box(xx, y, 360, 62, G if selected else R, H if selected else P, a, 9)
        text(f"{n:04b}", xx - 91, y, 38, W, mono, a)
        text(f"{n^13:04b}", xx + 91, y, 38, G, mono, a)
    for x in (305, 1615):
        a = ramp(8 if x == 305 else 9) * (1 - close)
        text("MESSAGE", x - 91, 228, 27, W, mono, a)
        text("KEY", x + 91, 228, 27, G, mono, a)
    row(13, 514, 114 - 47 * shrink + 47 * close)
    text("SERVER", 960, 392, 33, G, mono, 1 - close)
    if 11 <= t < 15:
        text(
            ["16 paths", "Random key", "1 in 16", "Odds unchanged"][int(t) - 11],
            960,
            654,
            43,
            G,
            head,
            ramp(int(t), 0.15),
            True,
        )
    if t >= 15:
        text("1011   XOR   0110", 960, 657, 36, G, mono, ramp(15, 0.3) * (1 - close))


def route():
    early = t < 2
    a = 1 - ramp(1.7, 0.3) if early else ramp(19, 0.35)
    y = 493
    for i in range(2):
        x = 386 + i * 620
        line(x, y, x + 528, y, R, 3, a)
        z = (t * 0.65 + 0.5 * i) % 1
        for j in range(9):
            dot(x + 528 * z - j * 8, y, 5 - j * 0.35, G, a * (1 - j / 9))
    for x, s in zip((340, 960, 1580), ("Alice", "Server", "Bob")):
        on = x != 1580 or t > 22.5
        text(s, x, 348, 52, W if on else M, head, a, True)
        if x == 960:
            for j in range(3):
                box(x, y - 56 + 56 * j, 192, 43, R, P, a, 7)
                dot(x - 68, y - 56 + 56 * j, 6, G, a)
                line(x - 43, y - 56 + 56 * j, x + 66, y - 56 + 56 * j, M, 2, a)
        else:
            box(x, y, 126, 208, G if on else R, P, a, 20)
            line(x - 18, y - 79, x + 18, y - 79, M, 4, a)
            dot(x, y + 79, 5, G if on else R, a)
            text("A" if x == 340 else "B", x, y, 55, G if on else M, head, a, True)
    if early:
        chip(
            "MIRA",
            340 + 620 * ramp(1.65, 0.35),
            707 - 165 * ramp(1.65, 0.35),
            225,
            G,
            a,
        )
        text("offline", 1580, 707, 36, M, mono, a)
        text("?", 960, 700, 72, G, head, ramp(0.87) * a * (1 - ramp(1.6, 0.2)), True)
        return
    if t < 21:
        p = ramp(19.08, 0.78)
        chip("public key", 1580 - 1240 * p, 695, 320, G, a)
        text("Signed by Bob?", 340, 804, 35, W, "Inter", p * (1 - ramp(20, 0.18)))
        chip("trusted identity", 960, 800, 410, W, ramp(20, 0.32))
        line(745, 800, 340, 800, G, 3, ramp(20.25, 0.35))
        line(340, 800, 340, 734, G, 3, ramp(20.49, 0.17))
        text("verified", 340, 635, 29, G, mono, ramp(20.64, 0.18))
    elif t < 24:
        p = ramp(22, 0.69)
        q = ramp(22.66, 0.34)
        d = ramp(23, 0.8)
        chip(
            "package",
            340 + 1240 * p,
            680 - 55 * sin(pi * p),
            265,
            W,
            ramp(21.46, 0.36) * (1 - q),
        )
        chip("private key", 1580, 795, 325, G, 1 - ramp(22.53, 0.13))
        for x, v in [(340, ramp(21, 0.45)), (1580, q)]:
            chip("secret" if d < 0.5 else "session key", x, 801 - d * 74, 342, G, v)
            for j in range(8):
                dot(x - 105 + j * 30, 803 - 160 * d, 6, G, sin(pi * d))
        text("KDF", 960, 740, 40, G, mono, ramp(23, 0.3))
    else:
        p = ramp(24.05, 0.57)
        bad = ramp(24.72, 0.22) * (1 - ramp(26, 0.18))
        good = ramp(26, 0.65)
        x = 340 + 620 * p + 620 * ramp(25, 0.48) - 1240 * ramp(26, 0.15) + 1240 * good
        if t < 26.7:
            row(9 if bad > 0.5 else 13, 690, 65, x, a=1 - ramp(26.46, 0.12))
            if bad:
                box(x - 40.95, 690, 65, 65, E, E, bad * 0.38)
            chip("tag", x, 794, 158, G, 1 - ramp(26.46, 0.12))
            text(
                "REJECT",
                1580,
                626,
                30,
                E,
                mono,
                ramp(25.45, 0.2) * (1 - ramp(26, 0.12)),
            )
        chip("MIRA", 1580, 707, 225, G, ramp(26.58, 0.26))
        chip("MIRA", 340, 707, 225, G, ramp(27, 0.36))
        text("Alice  →  Bob", 960, 710, 40, W, mono, ramp(27, 0.4))
        text("metadata", 960, 789, 31, M, mono, ramp(27.28, 0.4))


sections = {
    0: "How cryptography keeps a message secret",
    2: "Four bits stand in for a name",
    3: "A key is a row of switches",
    6: "XOR: same gives 0, different gives 1",
    7: "What can the server learn?",
    10: "One ciphertext, sixteen explanations",
    12: "What if every key is equally likely?",
    15: "Secret. Full length. Never reused.",
    16: "Bob has the one-time pad",
    17: "Two flips cancel out",
    18: "The cost of perfect secrecy",
    19: "Whose key is it?",
    20: "Check the signature first",
    21: "Key encapsulation",
    23: "Derive a key on each phone",
    24: "What if a bit changes?",
    25: "The tag no longer matches",
    26: "An intact message passes the check",
    27: "The name stays private",
}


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
    text(
        ["DELIVERY", "XOR", "OBSERVER", "ONE-TIME PAD", "TRUST", "DELIVERY"][
            bisect.bisect_right([2, 7, 15, 19, 24], i)
        ],
        1635,
        78,
        30,
        G,
    )
    title = max(j for j in sections if j <= i)
    text(sections[title], 960, 163, 59, G, head, 0.3 + 0.7 * ramp(title, 0.12), True)
    if 2 <= t < 8 or 16 <= t < 19:
        switches()
    elif 8 <= t < 16:
        fan()
    else:
        route()
    line(87, 879, 1833, 879, R)
    line(87, 879, 87 + 1746 * f / cuts[-1], 879, G, 3)
    s = script[i]
    mid = min(
        (j for j, v in enumerate(s) if v == " "), key=lambda j: abs(j - len(s) / 2)
    )
    lines = [s] if len(s) < 64 else [s[:mid], s[mid + 1 :]]
    for j, l in enumerate(lines):
        text(l, 960, 962 + (j - (len(lines) - 1) / 2) * 57, 45, W, "Inter")
    color(B, ramp(27.91, 0.09))
    c.paint()
    img = Image.frombuffer(
        "RGB",
        (surf.get_width(), surf.get_height()),
        surf.get_data(),
        "raw",
        "BGRX",
        0,
        1,
    )
    tmp = path.with_suffix(".part")
    img.save(tmp, "PNG", compress_level=1)
    tmp.replace(path)


if __name__ == "__main__":
    with mp.get_context("fork").Pool(6) as pool:
        pool.map(frame, range(0, cuts[-1], 24 if preview else 1), chunksize=8)
