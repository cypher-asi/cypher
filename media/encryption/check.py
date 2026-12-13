import json
from pathlib import Path
import subprocess

cuts = list(map(int, Path("cuts.txt").read_text().split()))
lines = Path("script.txt").read_text().splitlines()
assert len(cuts) == len(lines) + 1
assert 11 ^ 6 == 13 and 13 ^ 6 == 11
for m in range(16):
    assert [k for k in range(16) if m ^ k == 13] == [m ^ 13]
for s, f, g in zip(lines, cuts, cuts[1:]):
    assert len(s) * 24 / (g - f) <= 15

movie = "cypher-encryption.mp4"
streams = json.loads(
    subprocess.check_output(
        ["ffprobe", "-v", "error", "-show_streams", "-of", "json", movie]
    )
)["streams"]
v, a = streams
assert (v["width"], v["height"], v["r_frame_rate"], v["pix_fmt"]) == (
    1920,
    1080,
    "24/1",
    "yuv420p",
)
assert v["codec_name"] == "h264" and a["codec_name"] == "aac"
assert int(v["nb_frames"]) == cuts[-1]
assert abs(float(a["duration"]) - cuts[-1] / 24) < 0.05
raw = Path(movie).read_bytes()
assert raw.index(b"moov") < raw.index(b"mdat")
subprocess.run(
    ["ffmpeg", "-v", "error", "-xerror", "-i", movie, "-f", "null", "-"], check=True
)
print("Full decode OK:", cuts[-1], "frames;", a["duration"], "s audio")
