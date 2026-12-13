"""Run from xor-study: python cycles/finish.py <frame-directory>."""
import subprocess
import sys
from pathlib import Path
from PIL import Image
sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from render import composite

import argparse

parser = argparse.ArgumentParser()
parser.add_argument('frames', type=Path)
parser.add_argument('--still', type=int, choices=range(228, 348), metavar='FRAME')
args = parser.parse_args()
frames = args.frames
for i in ([args.still] if args.still else range(228, 348)):
    with Image.open(frames / f'{i:04}.png') as source:
        im = source.convert('RGB')
    # Supersample the small preview artwork, never shrink UHD plates.
    plate = im.resize((1920, 1080), Image.Resampling.LANCZOS) if im.size == (960, 540) else im
    scale = plate.height / 1080
    fade = Image.new('L', (1, plate.height))
    fade.putdata([min(255, max(0, round((y/scale-905)*3))) for y in range(plate.height)])
    plate.paste((1, 1, 2), (0, 0), fade.resize(plate.size))
    result = composite(plate, i, 1110, 395)
    if result.size != im.size:
        result = result.resize(im.size, Image.Resampling.LANCZOS)
    result.save(frames / f'final{i:04}.png')
if args.still:
    sys.exit(0)
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-framerate', '24', '-start_number', '228',
                '-i', frames / 'final%04d.png', '-frames:v', '120', '-an', '-vf', 'scale=out_color_matrix=bt709',
                '-c:v', 'libx264', '-crf', '15', '-pix_fmt', 'yuv420p', '-colorspace', 'bt709',
                '-color_primaries', 'bt709', '-color_trc', 'bt709', '-movflags', '+faststart', 'cycles/xor-cycles-branded.mp4'], check=True)
