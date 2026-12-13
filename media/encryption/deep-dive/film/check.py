import json, subprocess as sp, sys, wave
from pathlib import Path
import numpy as np
from voice import lines, script

movie = "cypher-6m.mp4"
v, a = json.loads(
    sp.check_output(["ffprobe", "-v", "error", "-show_streams", "-of", "json", movie])
)["streams"]
assert all(float(s["duration"]) == 345 and float(s["start_time"]) == 0 for s in (v, a))
assert (
    v["codec_name"],
    v["width"],
    v["height"],
    v["r_frame_rate"],
    v["nb_frames"],
    v["color_space"],
) == ("h264", 1920, 1080, "24/1", "8280", "bt709")
assert a["codec_name"] == "aac" and a["sample_rate"] == "24000"
b = Path(movie).read_bytes()
assert b.index(b"moov") < b.index(b"mdat")
assert " ".join(lines).split() == [
    w for l in script.splitlines() if not l.startswith("#") for w in l.split()
]
assert len(" ".join(lines).split()) == 711
for m in range(16):
    assert [k for k in range(16) if m ^ k == 13] == [m ^ 13]
assert 11 ^ 6 == 13 and 15 ^ 6 == 9 and 13 ^ 9 == 11 ^ 15 == 4
cuts, samples = np.loadtxt("timeline.txt", dtype=int).T
assert len(cuts) == len(lines) == 88 and cuts[0] == 120
ends = np.r_[cuts[1:], 8112]
assert np.all((ends - cuts) * 1000 >= samples)
expected = np.zeros(8280, bool)
for i, (f, n, end) in enumerate(zip(cuts, samples, ends)):
    expected[f : min(end, f + (n + 10499) // 1000)] = True
print(
    "Read seconds",
    samples.sum() / 24000,
    "chapter starts",
    cuts[[0, 7, 25, 36, 46, 54, 61, 66, 73, 80]] / 24,
)
cmd = ["ffmpeg", "-v", "error", "-xerror", "-i", movie]
# Decode every frame and check burned-in text presence beneath the progress rule.
raw = sp.check_output(
    cmd
    + [
        "-an",
        "-vf",
        "crop=1920:172:0:908,scale=96:9,format=gray",
        "-f",
        "rawvideo",
        "-",
    ]
)
seen = np.frombuffer(raw, "u1").reshape(-1, 864).max(axis=1) > 23
assert np.array_equal(seen, expected), np.flatnonzero(seen != expected)[:20]
audio = np.frombuffer(sp.check_output(cmd + ["-vn", "-f", "s16le", "-"]), "<i2")[
    :8280000
]
assert len(audio) == 8280000
if len(sys.argv) > 1:
    with wave.open(sys.argv[1]) as w:
        ref = np.frombuffer(w.readframes(8280000), "<i2")
    corr = np.corrcoef(ref, audio)[0, 1]
    print("Zero-lag correlation", corr)
    assert corr > 0.995
print("PASS: both streams, caption intervals, source and arithmetic")
