# Four bits, sixteen possibilities

[Play the local master](cypher-encryption.mp4) · 2:38.42 · 1920×1080 at 24 fps · H.264 / AAC mono, 24 kHz. The video is tracked directly, not hosted externally. Captions are burned in. Original English script, local Kokoro `af_heart` synthetic narration and a synthesized bell score.

## Source and creative choices

The [public Cypher index](https://www.cypher.net/api/v1/sites/cypher/posts) returned one post: **How cryptography keeps a message secret**, Cypher Research, `published` at `2026-12-06T17:00:00.000Z`, ID `d103fa45-82dc-424b-ad5f-1dfe4b9b8703`. It matches the [article](../../apps/website/content/posts/how-cryptography-keeps-a-message-secret.md), not the `.research.md` notes.

Mira is fictional. Four bits stand in for the name, not a character encoding. Hold 1101 still and fan out the alternatives: exactly one of sixteen independent, uniform keys works per message. This makes the unchanged odds visible without suggesting that the messages themselves must be equally likely. The last sequence switches from the ideal pad to the article’s simplified authenticated delivery model (article lines 38–78). The reused four tiles are a visual shorthand, not an actual cipher output or a suggestion that XOR supplies authentication. An unchanged tag fails for the illustrated edit. Identity trust precedes encapsulation; the server in this story sees routing metadata.

The two-tone /C follows `apps/website/src/app/icon.tsx`. Gold #f2e4c4, near-black #09090b, ink #e6e8eb and the type hierarchy follow `globals.css`. Key washes, thin rules, bit cells and adverse-only red follow the article's `charts/crypto` diagrams. Fonts from Google Fonts (Albert Sans, Inter and JetBrains Mono) include their OFL notices.

## Rebuild locally

On Linux use Python 3.14, Fontconfig, Cairo, FFmpeg with libx264 and ffprobe. Run here in a virtual environment:

```sh
pip install pycairo==1.29.2 numpy==2.5.5 pillow==13.0.0 kokoro-onnx==0.4.7
work=$(mktemp -d)
for file in kokoro-v1.0.onnx voices-v1.0.bin; do
  curl -fLsS "https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/$file" -o "$work/$file"
done
python sound.py "$work"
python film.py "$work/preview" preview
python film.py "$work/frames"
sh encode.sh "$work/frames" "$work"
python check.py
```

Each script line is a cue. `sound.py` updates `cuts.txt` in frames. For visuals alone, skip audio generation and use the committed cuts. The renderer resumes existing PNGs; use a fresh output folder after edits. Cairo renders display colors directly with vector antialiasing, no tone mapping or stochastic sampling. Encoding uses the BT.709 matrix. Temporary full frames 00000–03801 were rendered to `/tmp/cyfull` in production; render plus encode took 41 seconds locally at zero service cost. Only the master and reusable inputs are archived.

QA: 960×540 preview samples, measured glyph bounds during rendering, cue rates under 15 characters per second, exhaustive four-bit check, fast-start and stream metadata checks, full FFmpeg decode. Checks were programmatic, not a listening review.
