import re, sys
from pathlib import Path

root = Path(sys.argv[1] if len(sys.argv) > 1 else ".")
script = Path("../script/cut-6m/narration.md").read_text()
lines = []
for chapter in re.split(r"## \d+", script)[1:]:
    for sentence in re.split(r"(?<=[.?])\s+", chapter.strip()):
        if sentence.startswith("Instead,"):
            lines.extend(sentence.replace("key, a unique", "key,|a unique").split("|"))
        else:
            lines.append(sentence)
if __name__ == "__main__":
    from kokoro_onnx import Kokoro
    import numpy as np

    k = Kokoro(str(root / "kokoro-v1.0.onnx"), str(root / "voices-v1.0.bin"))
    for i, line in enumerate(lines):
        v, sr = k.create(line.replace("ChaCha", "Cha cha"), "af_heart", speed=0.84)
        assert sr == 24000
        np.save(root / f"{i}.npy", v)
        print(i, round(len(v) / sr, 2), line, flush=True)
