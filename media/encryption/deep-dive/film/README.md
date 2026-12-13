# How cryptography keeps a message secret

[Review the film](cypher-6m.mp4) · 05:45.000 inclusive · 8,280 frames at 24 fps · 1920×1080 BT.709 H.264, AAC mono 24 kHz. SHA-256 `e3b2312d7e1cd73e282524e75aee5c6d92be8b046393d4355bb92c4656952684`.

## Decisions

Only [ENG220’s production cut](../script/cut-6m/narration.md) at d50cb482 supplies speech and captions. The [picture sheet](../script/cut-6m/scenes.md) is conformed to 88 measured Kokoro af_heart takes (276.352 s), 29 seconds of teaching holds, inter-cue breathing room, five seconds of title and seven of credits. `timeline.txt` records start frame and voice sample count. Each frame spans 1,000 samples. `mix.py` synthesizes a new glass-tone score under the voice. The stream and fingerprint graphics are illustrative, not implementation outputs.

Cairo projects vector geometry with direct display colors, antialiasing and no stochastic sampling or tone mapping. Near phone planes flank the distant shared tray. The bank move adapts `../../preview3d.py` with sorted rows and new timing. Reuse the OFL typefaces in `../../fonts` and system DejaVu Sans for math. No original media is overwritten.

## Rebuild here

Linux, Python 3.12 virtual environment, Cairo development headers, Fontconfig, FFmpeg with libx264 and ffprobe. Use fresh frame directories after edits; otherwise PNGs resume. For picture only, use the committed timeline and skip voice and mix.

```sh
pip install pycairo==1.25.1 numpy==2.5.5 kokoro-onnx==0.4.7 onnxruntime==1.32.0
work=$(mktemp -d)
for file in kokoro-v1.0.onnx voices-v1.0.bin; do
  curl -fsSL "https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/$file" -o "$work/$file"
done
python voice.py "$work"
python mix.py "$work"
python render.py "$work/test" preview
python render.py "$work/frames"
sh encode.sh "$work/frames" "$work"
python check.py "$work/mix.wav"
```

## Review

`python check.py` also runs without the WAV. Full decode, both stream lengths and starts, caption presence on every frame, script tokens and four-bit arithmetic passed. Zero-offset correlation with the WAV: 0.99986. FFmpeg ebur128 measured −19.4 LUFS integrated, −0.9 dBFS true peak. Programmatic checks only; review pacing, pronunciation and visual legibility independently. Look for the server perspective at 01:08, odds at 01:41, encapsulation at 02:59 and five risks at 04:32.

Half-size tests preceded the full local CPU sequence `/tmp/cy6/00000.png` through `08279.png` (temporary). Render 121 s, encode 69 s, $0 paid compute. Only the master, timeline and reusable sources are archived.
