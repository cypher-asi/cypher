import cairo, ctypes, sys, bisect, multiprocessing as mp
from math import pi, sin, cos
from pathlib import Path

fc = ctypes.CDLL("libfontconfig.so.1")
for font in Path("../../fonts").glob("*.ttf"):
    assert fc.FcConfigAppFontAddFile(None, bytes(font.resolve()))
from voice import lines as script

cuts, samples = zip(
    *(map(int, row.split()) for row in Path("timeline.txt").read_text().splitlines())
)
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
lanes = [
    (side, (j - 3.5) * 72, n)
    for side, bank in ((-1, range(8)), (1, range(8, 16)))
    for j, n in enumerate(bank)
]
assert sorted(n for _, _, n in lanes) == list(range(16))
for _, _, n in lanes:
    assert [k for k in range(16) if n ^ k == 13] == [n ^ 13]


def glow(x, y, radius, opacity):
    g = cairo.RadialGradient(x, y, 0, x, y, radius)
    for r, a in [(0, 1), (0.28, 0.34), (1, 0)]:
        g.add_color_stop_rgba(r, 1, 0.73, 0.34, opacity * a)
    c.set_source(g)
    c.rectangle(x - radius, y - radius, radius * 2, radius * 2)
    c.fill()


def banks():
    lift = ramp(9.86, 0.80)
    labels = ramp(10.66, 0.09)
    focus = 0 if t < 9 else 15
    angle = (1 if focus else -1) * (1 - lift) * pi / 2
    pitch = mix(0.21, pi / 2, lift)
    distance = mix(855 - 304 * (t - 8 if t < 9 else t - 9), 1100, lift)

    def project(x, y, z=0):
        u = x * cos(angle) - y * sin(angle)
        v = x * sin(angle) + y * cos(angle)
        depth = distance - v * cos(pitch) - z * sin(pitch)
        if depth < 80:
            return None
        k = 1100 / depth
        return (
            960 + u * k,
            mix(415, 540, lift) + (v * sin(pitch) - z * cos(pitch)) * k,
            k,
        )

    c.save()
    c.rectangle(0, 205, 1920, 662)
    c.clip()
    glow(960, 450, 730, 0.13)
    for a in range(-900, 901, 60):
        for b in range(-900, 901, 60):
            p = project(a, b, -5)
            if p and 0 < p[0] < 1920:
                dot(*p[:2], min(3, p[2]), G, 0.22)

    for side, y, n in lanes:
        power = 1 if n == focus else mix(0.24, 1, lift)

        def rail(q, offset=0, height=3):
            return project(
                side * (500 - 375 * q), y * (1 - 0.87 * ease(q)) + offset, height
            )

        for offset, height, width, h, opacity in [
            (0, 0, 18, "b0803d", 0.13),
            (0, 1, 8, "382915", 1),
            (-4, 4, 1, G, 0.65),
            (4, 4, 1, G, 0.65),
            (0, 4, 2, "fbc877", 0.9),
        ]:
            last = None
            for j in range(41):
                p = rail(j / 40, offset, height)
                if last and p:
                    line(*last[:2], *p[:2], h, width * p[2], power * opacity)
                last = p
        for j, bit in enumerate(f"{n^13:04b}"):
            p = rail(0.08 + j * 0.16, -15, 6)
            if p and 80 < p[0] < 1840 and 180 < p[1] < 850:
                text(bit, *p[:2], min(54, 13 * p[2]), G, mono, power * (1 - lift))
        p = rail(((t - 8) * 2.4 + n * 0.13) % 1, 0, 7)
        if p:
            x, v, k = p
            glow(x, v, 29 * k, power)
            dot(x, v, 4 * k, "fff6de", power)

    # Front-facing raised cells keep the ciphertext legible during the crane.
    y = mix(365, 540, lift)
    glow(960, y, 226, 0.32)
    for j, bit in enumerate("1101"):
        x = 960 + (j - 1.5) * 70
        box(x, y + 8, 64, 88, "866739", "574329", 1, 8)
        box(x, y, 64, 88, G, H, 1, 8)
        text(bit, x, y, 52, W)
    text("SERVER", 960, y - 82, 28, G)
    if labels:
        for side, v, n in lanes:
            x, y = 960 + side * 674, 540 + v
            box(x, y, 348, 59, "937952", P, labels, 9)
            text(f"{n:04b}", x - 88, y, 38, W, mono, labels)
            text(f"{n^13:04b}", x + 88, y, 38, G, mono, labels)
            if v == -252:
                text("MESSAGE", x - 88, 230, 26, W, mono, labels)
                text("KEY", x + 88, 230, 26, G, mono, labels)
    a = 1 - ramp(9.88, 0.17)
    if a:
        box(960, 747, 614, 144, "947953", P, a)
        for x, n, title, h in [
            (770, focus, "MESSAGE", W),
            (1150, focus ^ 13, "KEY", G),
        ]:
            text(title, x, 711, 24, h, mono, a)
            text(f"{n:04b}", x, 769, 62, h, mono, a)
        text("XOR", 960, 765, 34, M, mono, a)
    c.restore()


# World axes: x across desk, d away from lens, z above desk.
def project(x, d, z=0):
    k = 1500 / (1500 + 0.83 * d - 0.55 * z)
    return 960 + x * k, 555 - (0.55 * d + 0.83 * z) * k, k


def slab(x, d, w, h, edge=R):
    for z, fill in [(-18, "242326"), (0, P)]:
        for dx, dy in [(-1, -1), (1, -1), (1, 1), (-1, 1)]:
            c.line_to(*project(x + dx * w / 2, d + dy * h / 2, z)[:2])
        c.close_path()
        color(fill)
        c.fill_preserve()
        color(edge)
        c.set_line_width(2)
        c.stroke()


def plate(s, x, y, h=G, w=390, size=36, a=1):
    box(x, y + 6, w, 76, R, "262529", a)
    box(x, y, w, 76, h, H if h == G else P, a)
    text(s, x, y, size, h, mono, a)


def pulse(x, y, X, Y, q, h=G):
    line(x, y, X, Y, h, 3, 0.6)
    u = mix(x, X, q)
    v = mix(y, Y, q)
    glow(u, v, 48, 0.65)
    dot(u, v, 7, h)


def title(s):
    text(s, 960, 163, 57, G, head, 1, True)


def note(s, h=M, y=807):
    text(s, 960, y, 34, h, head, 1, True)


def desk(i, p):
    intro = i < 7 or i >= 86
    bad = i in [61, 62, 77]
    auth = 63 <= i <= 65
    title(
        (
            "One night, ten years"
            if i < 4
            else (
                ["Alteration", "Identity", "Observation"][i - 4]
                if i < 7
                else "What each observer has"
            )
        )
        if intro
        else (
            "3   /   Key substitution"
            if i == 77
            else (
                "Whose public key?"
                if bad
                else "Verify before sending" if auth else "Key encapsulation"
            )
        )
    )
    if not intro and not bad and not auth:
        note("Assuming the right public key")
    # Central tray is far; the two local planes sit closer to camera.
    slab(0, 245, 600, 580)
    text("SERVER" if i != 65 else "IN PERSON", 960, 275, 29, M)
    for side, name in [(-1, "ALICE"), (1, "STRANGER" if bad else "BOB")]:
        x = 960 + side * 590
        h = E if bad and side == 1 else W
        slab(side * 555, -50, 370, 480, h)
        box(x, 509, 390, 468, R, P, 1, 36)
        text(name, x, 334, 32, h)
        line(x - 150, 377, x + 150, 377)
        if intro:
            text(
                "Source name" if side < 0 else "Offline" if i < 7 else "Recipient",
                x,
                525,
                44,
                G if side < 0 else M,
                head,
            )
        elif bad:
            text("Package" if side < 0 else "Private key", x, 460, 35, h)
            if i != 61 and side > 0:
                plate("OPEN", x, 620, E, 300)
        elif auth:
            if i == 65:
                text("Identity key", x, 440, 32, M)
                plate("B4 09 2F …", x, 552, G, 320)
                text("Fingerprint", x, 655, 28, W)
            elif side < 0:
                text("Verify signature", x, 463, 35, W, head)
                if i == 64:
                    plate("Trusted ID key", x, 600, G, 330, 32, p)
            else:
                text("Phone key", x, 500, 40, G)
        else:
            if side > 0:
                text("Private key" if i >= 56 else "Public key", x, 434, 34, W)
            if side < 0 and i >= 55:
                text("Public key", x, 434, 34, M, mono, p if i == 55 else 1)
            if (side < 0 and i >= 57) or i == 60:
                text(
                    "Fresh secret",
                    x,
                    522,
                    35,
                    G,
                    mono,
                    p if i == 57 else ease(p * 2) if i == 60 else 1,
                )
                if i >= 58:
                    plate(
                        "Derived key",
                        x,
                        646,
                        G,
                        312,
                        34,
                        p if i == 58 else ease(2 * p - 1) if i == 60 else 1,
                    )
            elif side > 0 and i >= 56:
                text("Offline", x, 575, 35, M)
    if intro:
        if i >= 2:
            plate("Alice → Bob", 960, 393, W)
            plate("Ciphertext", 960, 511, G)
            if i < 7:
                text("Overnight", 960, 617, 32, M)
            else:
                note("Visible routing   /   Hidden name", G)
        if i >= 3 and i < 7:
            line(350, 797, 1570, 797, G, 3)
            for j in range(11):
                dot(350 + 122 * j, 797, 7, G)
            text("1 night", 201, 797, 31, M)
            text("10 years", 1711, 797, 31, G)
        if i <= 2:
            x = mix(370, 960, p if i == 2 else 0)
            glow(x, 614, 76, 0.75)
            dot(x, 614, 11, G)
    elif bad:
        plate("Stranger’s key", 960, 435, E)
        pulse(766, 435, 565, 435, 1 - p if i == 62 else p, E)
        if i != 61:
            pulse(565, 630, 1355, 630, p, E)
            note("Wrong recipient", E)
    elif auth:
        if i == 65:
            plate("MATCH", 960, 540, G, 300, 36, p)
            note("Compare in person before sending")
        else:
            plate("Bob’s phone key", 960, 393, W)
            plate("Signature", 960, 511, G)
            pulse(765, 511, 567, 511, p)
    elif i == 55:
        pulse(1355, 515, 565, 515, p)
    elif i >= 57:
        plate(
            "Package",
            mix(535, 960, ease(p * 2)) if i == 57 else 960,
            365,
            G,
            320,
            31,
            ease(p * 2) if i == 57 else 1,
        )
        if i >= 59:
            for j, s in enumerate(["Nonce", "Ciphertext", "Tag"]):
                text(s, 960, 437 + j * 57, 33, W, mono, p if i == 59 else 1)
        if i == 60:
            pulse(1120, 365, 1355, 462, ease(p * 2))


def xor(i, p):
    title(
        "Four bits"
        if i < 13
        else "Exclusive or" if i < 22 else "The same key undoes the change"
    )
    note(
        "Toy message, not a name encoding"
        if i < 13
        else (
            "Match → 0      /      Differ → 1"
            if i < 22
            else "1101   ⊕   0110   =   1011"
        )
    )
    for j in range(4):
        active = 14 <= i <= 21 and j == (i - 14) // 2
        x = 721 + j * 212
        slab((j - 1.5) * 200, 40, 168, 800, G if active else R)
        for r, bits in enumerate(
            ["1011", "0110", "1101"] if i < 22 else ["1101", "0110", "1011"]
        ):
            if r == 1 and i < 9 or r == 2 and (i < 15 + j * 2 or i == 22):
                continue
            y = 337 + r * 165
            if r == 1 and i in [9, 22]:
                y -= 95 * (1 - p)
            b = bits[j]
            h = G if r == 1 or active else W
            k = 1 if active else 0.85
            if i == 23 and r == 2 and j in [1, 2]:
                z = ease(p * 2.5 - (j - 1))
                k *= abs(cos(z * pi))
                b = "1101"[j] if z < 0.5 else b
            if r == 2 and i == 15 + j * 2:
                k *= ease(p * 3)
            if k > 0.04:
                box(x, y + 9, 118, 132 * k, R, "40382b")
                box(x, y, 118, 132 * k, h, H if h == G else P)
                text(b, x, y, 80 * k, h)
    for j, s in enumerate(
        ["MESSAGE", "SECRET KEY", "RESULT"]
        if i < 22
        else ["RESULT", "SECRET KEY", "MESSAGE"]
    ):
        if i >= [7, 9, 15 if i < 22 else 23][j]:
            text(s, 379, 337 + j * 165, 32, M)
    if i >= 13:
        text("⊕", 554, 502, 60, G, "DejaVu Sans")


def odds(i, p):
    title(
        "One in sixteen"
        if i < 39
        else "Expected counts" if i <= 42 else "The one-time pad"
    )
    if i <= 38:
        for j, m in enumerate([0, 15]):
            lift = ease(2 * p - j) if i == 36 else 1
            k = 1500 / (1500 + 430 * (1 - lift))
            y = 375 + 255 * j - 74 * (1 - lift)
            text(["YES   0000", "NO    1111"][j], 960, y - 77, 37, W)
            for n in range(16):
                h = G if n == m ^ 13 and lift > 0.85 else R
                x = 960 + (n - 7.5) * 104 * k
                box(x, y, 94 * k, 76 * k, h, H if h == G else P)
                text(f"{n:04b}", x, y, 31 * k, G if h == G else M)
                if h == G:
                    glow(x, y, 82, 0.24)
                    text("1101", x, y + 78, 32, G)
        note("16 equally likely keys   /   independent of the message")
    elif i <= 42:
        for j, n in enumerate([48, 16]):
            y = 388 + 208 * j
            text(["YES", "NO"][j], 235, y, 37, W)
            for a in range(n):
                x = 364 + (a % 16) * 36
                v = y + 40 * (a // 16 - (n // 16 - 1) / 2)
                dot(
                    x,
                    v,
                    12,
                    G if i >= 40 and a % 16 == 0 else M,
                    ease(3 * p - j * 1.5 - a / n) if i == 39 else 1,
                )
            text(str(n), 1050, y, 52, W)
            if i >= 40:
                text("× 1/16  =", 1285, y, 41, M)
                text(str(n // 16), 1510, y, 61, G, mono, p if i == 40 else 1)
        if i >= 41:
            note("48 : 16  =  3 : 1      /      3 : 1 after", G)
    else:
        for j, s in enumerate(
            ["Independent & uniform", "Secret & as long as the message", "Used once"]
        ):
            plate(s, 960, 335 + j * 136, G, 880, 39, ease(p * 3 - j) if i == 43 else 1)
        note("Ciphertext alone leaves the odds unchanged")


def stream(i, p):
    title("Equal lengths" if i == 46 else "ChaCha20" if i < 51 else "ChaCha20-Poly1305")
    if i == 46:
        for j, s in enumerate(["Data", "Fresh key"]):
            text(s + "   /   1 GB", 960, 300 + j * 230, 41, W)
            for n in range(32):
                box(
                    169 + n * 51,
                    398 + j * 230,
                    41,
                    95,
                    G if j else M,
                    H if j else P,
                    ease(2 * p - n / 32),
                    6,
                )
    elif i < 51:
        for j, x in enumerate([542, 1378]):
            if j and i < 49:
                continue
            slab((x - 960) * 0.95, 30, 628, 808)
            text(["ALICE", "BOB"][j], x, 295, 31, M)
            plate("Shared key", x, 395, G, 364)
            if i >= 48:
                text("Nonce   +   Counter", x, 489, 35, W)
                text("unique per key", x - 115, 550, 25, G)
                text(f"{int((i-48+p)*4):02}", x + 165, 550, 36, G)
                n = int((i - 48 + p) * 4)
                plate(f"{(47453*(1+n))%65536:016b}", x, 664, W, 504, 39)
        if i >= 48:
            note("Stream   ⊕   Message   →   Ciphertext", G)
        else:
            text("Short shared key", 1378, 494, 51, G, head)
    else:
        for j, s in enumerate(
            [
                "Ciphertext" if i != 53 else "Edited ciphertext",
                "Tag" if i != 53 else "Unchanged tag",
            ]
        ):
            plate(s, 590, 407 + j * 150, E if not j and i == 53 else G, 491)
        pulse(840, 483, 1220, 483, p)
        line(1220, 310, 1220, 660, W, 5)
        text("BOB", 1490, 327, 32, M)
        plate("REJECT" if i == 53 else "Check tag", 1490, 483, E if i == 53 else W)
        note("Verify before accepting")


def mathscene(i, p):
    if i <= 70:
        title(
            "Can we reverse the sum?"
            if i < 70
            else "A sufficiently capable, fault-tolerant quantum computer"
        )
        pts = [
            (x, y)
            for x in range(17)
            for y in range(17)
            if (y * y - x**3 - 2 * x - 2) % 17 == 0
        ]
        path = [(5, 1), (6, 3), (3, 1), (13, 7), (16, 4)]

        def loc(x, y):
            return 324 + 34 * x, 772 - y * 31

        for x in range(17):
            for y in range(17):
                dot(*loc(x, y), 2, R)
        for pt in pts:
            dot(*loc(*pt), 8, M)
        n = 0 if i < 68 else min(4, int(p * 6)) if i == 68 else 4
        for j, pt in enumerate(path[: n + 1]):
            if i >= 69 and j not in (0, 4):
                continue
            x, y = loc(*pt)
            glow(x, y, 56, 0.45)
            dot(x, y, 13, G)
            if i < 69 and j:
                line(*loc(*path[j - 1]), x, y, G, 2, 0.56)
        text("y² = x³ + 2x + 2   (mod 17)", 1340, 310, 38, W)
        text("Start   G = (5, 1)", 1340, 399, 36, M)
        if i < 69:
            text(" → ".join(["G", "2G", "4G", "8G"][: min(n + 1, 4)]), 1340, 536, 47, G)
            if n == 4:
                text("8G + 4G + G = 13G", 1340, 658, 41, G)
            text("Counts are copies of G", 1340, 755, 32, M)
        else:
            plate("How many copies?", 1340, 542, G, 565, 45)
            text("End   (16, 4)", 1340, 657, 39, W)
            text("Easy at toy size", 1340, 747, 35, M)
    else:
        title("Small errors in public equations")
        if i == 72:
            for d in reversed(range(0, 2000, 110)):
                for x in range(-768, 769, 128):
                    u, v, k = project(x, d)
                    line(
                        u - 45 * k,
                        v,
                        u + 45 * k,
                        v,
                        G,
                        8 * k,
                        0.32 * ease(3 * p - d / 1000),
                    )
        q = ease((p - 0.52) * 4) if i == 71 else 1
        for j, expr in enumerate(["2 × 3 + 5", "3 + 2 × 5"]):
            y = 419 + j * 153
            plate(
                expr if q < 0.5 else ["2 × ? + ?", "? + 2 × ?"][j], 604, y, W, 454, 47
            )
            plate(
                ["11", "13"][j] if q < 0.5 else ["+ 1", "− 1"][j], 1017, y, G, 195, 46
            )
            if q > 0:
                plate("→  12", 1378, y, G, 292, 47, q)
        note("Illustration of noise only   /   not a secure size")


def risk(i, p):
    if i == 73:
        title("Five ways the name could escape")
        for j in range(5):
            plate(str(j + 1), 480 + 240 * j, 512, G, 168, 54, ease(5 * p - j))
    elif i == 74:
        title("1   /   A mathematical shortcut?")
        plate("Public exchange", 545, 490, W, 476)
        pulse(783, 490, 1140, 490, p, E)
        plate("Secret", 1350, 490, E, 396, 47, p)
    elif i <= 76:
        title("2   /   Record now, wait")
        for j in range(2):
            y = 410 + j * 208
            text(["LIVE", "COPY"][j], 368, y, 35, M)
            pulse(542, y, 1565, y, p if not j or i == 75 else 1)
            plate(
                "Upgrade" if not j and i == 76 else "Tonight’s traffic",
                1065,
                y,
                E if j else G,
                525,
            )
        if i == 76:
            note("The recording stays the same")
    elif i <= 79:
        title("4   /   Repeating the mask")
        q = ease(4 * (p - 0.26)) if i == 79 else 0
        for j in [0, 1]:
            y = 372 + 216 * j
            plate(["1011", "1111"][j], 501, y, W, 260, 50)
            plate(["1101", "1001"][j], 1419, y, W, 260, 50)
            text("⊕", 719, y, 48, M, "DejaVu Sans", 1 - q)
            text("=", 1201, y, 49, M, mono, 1 - q)
            d = (1 - 2 * j) * 195 * (1 - q)
            x, v, k = project(0, d, 66)
            plate("0110", x, v, G, 270 * k, 49 * k, 1 - ease((q - 0.8) * 5))
        if q > 0.9:
            text("Mask: 0000", 960, 490, 38, M)
            text("⊕", 501, 480, 48, G, "DejaVu Sans")
            text("⊕", 1419, 480, 48, G, "DejaVu Sans")
        if q > 0.95:
            note("1101 ⊕ 1001  =  0100  =  1011 ⊕ 1111", G, 740)
            text("Difference pattern only", 960, 815, 30, M)
    else:
        title(
            "5   /   Year nine"
            if i == 80
            else "Forward-secret protocol" if i <= 83 else "A readable backup"
        )
        for j, x in enumerate([547, 1373]):
            slab((x - 960) * 0.95, 30, 604, 700)
            text(
                ["LONG-TERM KEY", "PAST SESSION" if i < 84 else "BACKUP"][j],
                x,
                374,
                34,
                M,
            )
            plate(
                (
                    "Stolen"
                    if not j
                    else (
                        "Source name"
                        if i == 85
                        else "Readable" if i == 84 else "Locked"
                    )
                ),
                x,
                509,
                E if not j or i == 85 else G,
                402,
            )
            if i in (82, 83) and j:
                text("Fresh secret erased", x, 645, 31, M)
        if i == 83:
            note("Not guaranteed by simple encapsulation")


def frame(f):
    global c, t
    path = out / f"{f:05d}.png"
    if path.exists():
        return
    scale = 0.5 if preview else 1
    surf = cairo.ImageSurface(cairo.FORMAT_RGB24, int(1920 * scale), int(1080 * scale))
    c = cairo.Context(surf)
    c.scale(scale, scale)
    color(B)
    c.paint()
    i = bisect.bisect_right(cuts, f) - 1
    box(116, 78, 71, 71, "000000", "000000")
    text("/", 104, 78, 43, G, mono, 1, True)
    text("C", 130, 78, 48, W, mono, 1, True)
    text("Cypher Research", 338, 78, 38, W, head, 1, True)
    if i < 0 or f >= 8112:
        if i >= 0:
            text("Based on", 960, 319, 38, M, head)
        text("How cryptography keeps", 960, 448, 92, G, head, 1, True)
        text("a message secret", 960, 556, 92, W, head, 1, True)
        if i >= 0:
            note("Figures adapted from the article.", M, 727)
        else:
            x = mix(960, 370, ease((f - 82) / 38))
            y = mix(696, 614, ease((f - 82) / 38))
            glow(x, y, 84, 0.72)
            dot(x, y, 11, G)
    else:
        p = ease((f - cuts[i]) * 1000 / samples[i])
        section = bisect.bisect_right([0, 7, 25, 36, 46, 54, 61, 66, 73, 80], i)
        text(f"{section:02}   /   10", 1700, 78, 29, G)
        if i < 7 or 54 <= i <= 65 or i in [77, 86, 87]:
            desk(i, p)
        elif i < 25:
            xor(i, p)
        elif i < 36:
            title(
                "Possible explanations"
                if i >= 28
                else "The server sees only ciphertext"
            )
            if i < 28:
                if i == 25:
                    for side in (-1, 1):
                        slab(side * (550 + p * 750), -50, 370, 480)
                for j, b in enumerate("1101"):
                    plate(b, 720 + j * 160, 505, G, 123, 58)
                    if i == 27 and int(p * 4) == j:
                        glow(720 + j * 160, 505, 89, 0.38)
            else:
                t = (
                    8 + (f - cuts[28]) / (cuts[30] - cuts[28])
                    if i < 30
                    else (
                        9 + 0.86 * (f - cuts[30]) / (cuts[32] - cuts[30])
                        if i < 32
                        else 9.86 + min(1, (f - cuts[32]) / 45)
                    )
                )
                banks()
        elif i <= 45:
            odds(i, p)
        elif i <= 53:
            stream(i, p)
        elif i <= 72:
            mathscene(i, p)
        else:
            risk(i, p)
        line(87, 879, 1833, 879, R)
        line(87, 879, 87 + 1746 * f / 8280, 879, G, 3)
        s = script[i]
        mid = min(
            (j for j, v in enumerate(s) if v == " "), key=lambda j: abs(j - len(s) / 2)
        )
        ls = [s] if len(s) < 64 else [s[:mid], s[mid + 1 :]]
        if (f - cuts[i]) * 1000 < samples[i] + 9500:
            for j, l in enumerate(ls):
                text(l, 960, 962 + (j - (len(ls) - 1) / 2) * 57, 45, W, "Inter")
    tmp = path.with_suffix(".part")
    surf.write_to_png(str(tmp))
    tmp.replace(path)


if __name__ == "__main__":
    with mp.get_context("fork").Pool(4) as pool:
        pool.map(frame, range(0, 8280, 16 if preview else 1), chunksize=12)
