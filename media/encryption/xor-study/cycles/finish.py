"""Run from xor-study: python cycles/finish.py <frame-directory>."""
import subprocess
import sys
from pathlib import Path
from PIL import Image
sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from render import composite

frames = Path(sys.argv[1])
for i in range(228, 348):
    with Image.open(frames / f'{i:04}.png') as source:
        im = source.convert('RGB')
    # Draw the same 1080p artwork before downsampling to the plate resolution.
    plate = im.resize((1920, 1080), Image.Resampling.LANCZOS)
    # Feather the floor reflection into the black caption margin.
    fade = Image.new("L", (1, 1080))
    fade.putdata([min(255, max(0, (y-905)*3)) for y in range(1080)])
    plate.paste((1, 1, 2), (0, 0), fade.resize(plate.size))
    composite(plate, i, 1110, 395).resize(im.size, Image.Resampling.LANCZOS).save(frames / f'final{i:04}.png')
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-framerate', '24', '-start_number', '228',
                '-i', frames / 'final%04d.png', '-frames:v', '120', '-an', '-vf', 'scale=out_color_matrix=bt709',
                '-c:v', 'libx264', '-crf', '15', '-pix_fmt', 'yuv420p', '-colorspace', 'bt709',
                '-color_primaries', 'bt709', '-color_trc', 'bt709', '-movflags', '+faststart', 'cycles/xor-cycles.mp4'], check=True)
