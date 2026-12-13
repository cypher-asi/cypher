# XOR studio excerpt

From `media/encryption/xor-study`, render the self-contained Blender 4.5 scene and composite the site mark, captions and table with Pillow and FFmpeg:

```sh
blender -b cycles/xor-studio.blend -o /tmp/xor-plates/#### -a
python cycles/finish.py /tmp/xor-plates
```

The scene uses frames 228–347 inclusive at 24 fps, CPU Cycles, 6 samples with denoising, AgX Medium High Contrast and 50% of 1920×1080. For a higher quality plate, use 100% and increase samples before rendering. Keep four-digit PNG names and source frame numbers. The finishing script writes `cycles/xor-cycles.mp4` and needs the repository fonts and website wordmark. The scene alone has no typography.

To regenerate the scene from scratch, run `blender -b --factory-startup --python-exit-code 1 -P cycles/build.py` (overwrites the blend). The build script also works with Python 3.11 and `bpy==4.5.3`.
