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
parser.add_argument('--still', type=int, choices=range(168, 408), metavar='FRAME')
parser.add_argument('--uhd-test', action='store_true')
args = parser.parse_args()
sequence = range(168, 408) if args.uhd_test else range(228, 348)
output = 'cycles/xor-uhd-test.mp4' if args.uhd_test else 'cycles/xor-cycles-branded.mp4'
frames = args.frames
for i in ([args.still] if args.still else sequence):
    with Image.open(frames / f'{i:04}.png') as source:
        im = source.convert('RGB')
    if args.uhd_test and im.size != (3840, 2160):
        raise ValueError(f'Frame {i} is not native UHD')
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
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-framerate', '24', '-start_number', str(sequence.start),
                '-i', frames / 'final%04d.png', '-frames:v', str(len(sequence)), '-an', '-vf', 'scale=out_color_matrix=bt709',
                '-c:v', 'libx264', '-crf', '15', '-pix_fmt', 'yuv420p', '-colorspace', 'bt709',
                '-color_primaries', 'bt709', '-color_trc', 'bt709', '-movflags', '+faststart', output], check=True)
