# XOR studio excerpt

From `media/encryption/xor-study`, render the self-contained Blender 4.5 scene and composite the site mark, captions and table with Pillow and FFmpeg:

```sh
blender -b cycles/xor-studio.blend -o /tmp/xor-plates/#### -a
python cycles/finish.py /tmp/xor-plates
```

The scene uses frames 228–347 inclusive at 24 fps, CPU Cycles, 6 samples with denoising, AgX Medium High Contrast and 50% of 1920×1080. For a higher quality plate, use 100% and increase samples before rendering. Keep four-digit PNG names and source frame numbers. The finishing script writes `cycles/xor-cycles.mp4` and needs the repository fonts and website wordmark. The scene alone has no typography.

To regenerate the scene from scratch, run `blender -b --factory-startup --python-exit-code 1 -P cycles/build.py` (overwrites the blend). The build script also works with Python 3.11 and `bpy==4.5.3`.

## Native UHD review frame

From `media/encryption/xor-study`, with bpy 4.5.3 and Pillow installed:

```sh
mkdir -p /tmp/xor-uhd
python -c 'import bpy; bpy.ops.wm.open_mainfile(filepath="cycles/xor-studio.blend"); s=bpy.context.scene; s.frame_set(308); r=s.render; r.resolution_x=3840; r.resolution_y=2160; r.resolution_percentage=100; s.cycles.samples=24; s.cycles.use_denoising=True; r.filepath="/tmp/xor-uhd/0308.png"; bpy.ops.render.render(write_still=True)'
python cycles/finish.py /tmp/xor-uhd --still 308
```

`/tmp/xor-uhd/final0308.png` corresponds to `xor-4k-0308.png` (3.33 seconds into the preview). Cycles CPU, AgX Medium High Contrast, 24 samples with denoising: 146.4 seconds locally. The still path skips video encoding. Future sequence runs write `xor-cycles-branded.mp4`, leaving the original preview intact. Test adjacent frames for temporal noise before a full GPU run.

## Ten-second GPU test (frames 168–407)

Build separately with `python cycles/build.py --uhd-test` from `xor-study` (bpy 4.5.3). Transfer `cycles/xor-test.blend` and `cycles/gpu_test.py` to a fresh directory on the authorized NVIDIA test pod. Run `python gpu_test.py probe`, verify GPU usage and review frame 308, then estimate runtime before `python gpu_test.py remaining`. Both commands require a Cycles GPU. Retrieve `plates/` and terminate the test pod immediately, including on failure. Verify removal through RunPod.

Locally run `python cycles/finish.py plates --uhd-test` to composite and encode `cycles/xor-uhd-test.mp4`. Check for 240 frames at UHD 24 fps and no audio before delivery. The probe alone can be composited with `--uhd-test --still 308`.

## Replace the presenter

From `media/encryption/xor-study`, use Python with Pillow and FFmpeg on PATH. Supply the original Cycles PNG plates `0228.png` through `0347.png` (960×540 for the local preview), not the captioned `final` images.

```sh
python cycles/presenter.py /tmp/ren7plates presenter.mp4 cycles/my-split.mp4
ffplay -autoexit cycles/my-split.mp4
```

Replace `presenter.mp4` with a still or video. Use square pixels, ideally 9:16 at 540×960 or larger, with the face near center. The compositor scales to cover and center-crops the portrait. Both panels have square corners and matching one-pixel gray borders outside the artwork. It takes the first five seconds at 24 fps and holds the last frame for shorter clips. The 1920×1080 H.264 output is silent and refuses to overwrite an existing file. The left panel centers titles and captions at x=670; the right inset starts at x=1340. The reference portrait and local review movie are not committed.

### Aligned panel handoff

Call `presenter.place_panels(canvas, portrait)` once on the finished RGB explainer canvas. It draws both square gray borders in place. Coordinates below are inclusive. The portrait remains unscaled, with its outer background rows repeated above and below by 35 pixels at HD or 70 at UHD. Use a clean backdrop at both edges.

| Canvas | Left x | Right x | Both y | Gap | Stroke | Portrait size and origin |
| --- | --- | --- | --- | --- | --- | --- |
| 1920×1080 | 24–1316 | 1339–1880 | 24–1055 | 22 | 1 | 540×960 at (1340,60) |
| 3840×2160 | 48–2633 | 2678–3761 | 48–2111 | 44 | 2 | 1080×1920 at (2680,120) |

The CLI makes an HD preview. For UHD, pass native UHD artwork and portrait to the helper rather than enlarging the preview.
