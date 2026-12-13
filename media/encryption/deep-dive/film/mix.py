from voice import root, lines
import numpy as np, wave

holds = {
    3: 2,
    21: 2,
    24: 2,
    35: 4,
    37: 2,
    42: 3,
    53: 2,
    59: 2,
    62: 2,
    69: 3,
    76: 1,
    79: 2,
    85: 2,
}
clips = [np.load(root / f"{i}.npy") for i in range(len(lines))]
sizes = np.ceil(np.array(list(map(len, clips))) / 1000).astype(int)
gap = (333 * 24 - sizes.sum() - sum(holds.values()) * 24) / (len(lines) - 1)
a = np.zeros(8280000)
starts = []
f = 120
for i, v in enumerate(clips):
    starts.append(round(f))
    p = round(f) * 1000
    a[p : p + len(v)] = v * min(0.11 / v.std(), 0.83 / abs(v).max())
    f += sizes[i] + holds.get(i, 0) * 24 + (gap if i != 47 else 0)
assert round(f) == 8112
np.savetxt("timeline.txt", list(zip(starts, map(len, clips))), fmt="%d")


# Glass harmonics over a slow fifth pedal; invert the motif for recovery.
def tone(start, n, d, gain):
    seg = a[int(start * 24000) : int((start + d) * 24000)]
    t = np.arange(len(seg)) / 24000
    w = 2 * np.pi * 110 * 2 ** (n / 12) * t
    seg += (
        gain
        * (np.sin(w) + 0.26 * np.sin(2.003 * w) + 0.12 * np.sin(3.01 * w))
        * np.exp(-4 * t / d)
        * np.minimum(t / 0.056, 1)
    )


for bar in range(58):
    b = [0, 5, -3, -5, 0, 7, 5, -5][bar % 8] if bar < 56 else 0
    tone(bar * 6, b, 8, 0.029)
    tone(bar * 6 + 0.08, b + 7, 7, 0.012)
    notes = [12, 19, 26, 27 if b in [0, 7] else 28, 19]
    if bar % 3 == 1:
        notes.reverse()
    for j, t in enumerate([0, 1.5, 2.25, 3.75, 5.25]):
        if bar % 4 == 3 and j > 1:
            break
        tone(bar * 6 + t, b + notes[j], 3, 0.041 if bar in [0, 57] else 0.015)
for i in [15, 17, 19, 21, 24, 35, 42, 60, 65, 79, 86]:
    tone(starts[i] / 24, 31 if i % 2 else 24, 2, 0.026)
a[-48000:] *= np.linspace(1, 0, 48000)
with wave.open(str(root / "mix.wav"), "wb") as w:
    w.setparams((1, 2, 24000, 0, "NONE", "NONE"))
    w.writeframes((a * 29400 / max(abs(a))).astype("<i2").tobytes())
