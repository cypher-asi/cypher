from kokoro_onnx import Kokoro
import numpy as np, wave, sys
from pathlib import Path

root = Path(sys.argv[1])
k = Kokoro(str(root / "kokoro-v1.0.onnx"), str(root / "voices-v1.0.bin"))
clips = []
frames = [0]
for i, line in enumerate(Path("script.txt").read_text().splitlines()):
    v, sr = k.create(
        line.replace("XOR", "exclusive or").replace("…", "."), "af_heart", speed=0.97
    )
    assert sr == 24000
    length = max(len(v) / sr + 1.45, len(line) / 15 + 1, 5.35)
    n = int(np.ceil(length * 24))
    print(i, n / 24, len(v) / sr, flush=True)
    frames.append(frames[-1] + n)
    a = np.zeros(n * 1000)
    a[11000 : 11000 + len(v)] = v * min(0.115 / np.std(v), 0.86 / max(abs(v)))
    clips.append(a)
np.savetxt("cuts.txt", frames, fmt="%d")
a = np.concatenate(clips)


def bell(start, note, vol, d):
    seg = a[int(start * sr) : int((start + d) * sr)]
    t = np.arange(len(seg)) / sr
    phase = 2 * np.pi * 220 * 2 ** (note / 12) * t
    seg += (
        vol
        * (np.sin(phase) + 0.23 * np.sin(phase * 2.005))
        * np.exp(-5 * t / d)
        * np.minimum(t / 0.025, 1)
    )


for i, (f, g) in enumerate(zip(frames, frames[1:])):
    root = [0, -5, -8, -3][(i // 2) % 4]
    bell(f / 24, root - 12, 0.034, 5.2)
    for j, n in enumerate([7, 12, 16 if root in (-8, -3) else 15, 19]):
        bell((f + (g - f) * j / 4) / 24, root + n, 0.017, 2.6)
    if i in (5, 11, 17, 25, 26):
        for j in range(4):
            bell(
                (f + (g - f) * (0.16 + 0.14 * j)) / 24,
                [12, 19, 24, 27][j] - (7 if i == 25 else 0),
                0.044,
                1.1,
            )
a[-24000:] *= np.linspace(1, 0, 24000)
with wave.open(str(Path(sys.argv[1]) / "mix.wav"), "wb") as w:
    w.setparams((1, 2, sr, 0, "NONE", "NONE"))
    w.writeframes((a * 31000 / max(abs(a))).astype("<i2").tobytes())
