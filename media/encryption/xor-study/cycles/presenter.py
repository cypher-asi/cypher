"""Composite the five-second Cycles excerpt with a still or video portrait."""
import argparse
from pathlib import Path
import subprocess
import sys
from tempfile import TemporaryDirectory

from PIL import Image, ImageDraw

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from render import composite, face, gold, mark, white

BLACK = (1, 1, 2)
CENTER = 670
BORDER = (54, 54, 58)  # Lift the dark UI border for one-pixel video contrast.
FFMPEG = ['ffmpeg', '-nostdin', '-loglevel', 'error', '-xerror']


def explainer(source, frame):
    plate = source.convert('RGB').resize((1920, 1080), Image.Resampling.LANCZOS)
    # Keep the animated table and ciphertext; reflow the header and subtitle separately.
    art = composite(plate, frame, 1110, 395)
    diagram = art.crop((0, 120, 1920, 984))
    fade = Image.new('L', (1, 864))
    fade.putdata([max(0, (y-780)*3) for y in range(864)])
    diagram.paste(BLACK, (0, 0), fade.resize(diagram.size))
    canvas = Image.new('RGB', (1920, 1080), BLACK)
    canvas.paste(diagram.resize((1280, 576), Image.Resampling.LANCZOS), (CENTER-640, 252))
    canvas.paste(gold, (54, 46), mark(1).resize((70, 57), Image.Resampling.LANCZOS))
    draw = ImageDraw.Draw(canvas)
    draw.text((1290, 74), 'CYPHER RESEARCH', font=face(21, True), fill=white, anchor='rm')
    draw.text((CENTER, 167), 'XOR  /  FOUR BITS', font=face(40, False), fill=white, anchor='mm')
    t = frame / 24
    if t < 10:
        line = 'Change the message. Choose the key that flips just the right bits.'
        opacity = min(1, (10-t)*3)
    else:
        line = 'All sixteen pairs produce the same ciphertext.'
        opacity = max(0, min(1, (t-10.1)*3))
    color = tuple(round(c*opacity) for c in white)
    draw.text((CENTER, 930), line, font=face(30, True), fill=color, anchor='mm')
    return canvas


def place_panels(canvas, portrait):
    """Place a native 9:16 portrait and outline both panels on an HD or UHD canvas."""
    scale = canvas.width // 1920
    if scale not in (1, 2) or canvas.size != (1920*scale, 1080*scale):
        raise ValueError('Expected HD or UHD canvas')
    if portrait.size != (540*scale, 960*scale):
        raise ValueError('Expected a 9:16 portrait at the canvas scale')

    # Extend only the background rows; preserve the helmet and original framing.
    x, y = 1340*scale, 60*scale
    top, bottom = 24*scale, 1056*scale
    padding = y - top - scale
    canvas.paste(portrait, (x, y))
    for row, dest in ((0, y-padding), (portrait.height-1, y+portrait.height)):
        edge = portrait.crop((0, row, portrait.width, row+1))
        canvas.paste(edge.resize((portrait.width, padding)), (x, dest))

    draw = ImageDraw.Draw(canvas)
    for left, right in ((24, 1317), (1339, 1881)):
        draw.rectangle((left*scale, top, right*scale-1, bottom-1),
                       outline=BORDER, width=scale)


def compose(plates, presenter, output, tmp):
    filters = ('tpad=stop_mode=clone:stop_duration=5,fps=24,'
               'scale=540:960:force_original_aspect_ratio=increase,crop=540:960,setsar=1')
    subprocess.run(FFMPEG + ['-i', presenter, '-vf', filters, '-frames:v', '120',
                             tmp/'portrait%03d.png'], check=True)
    for n in range(120):
        with Image.open(plates/f'{228+n:04}.png') as source:
            canvas = explainer(source, 228+n)
        with Image.open(tmp/f'portrait{n+1:03}.png') as portrait:
            place_panels(canvas, portrait.convert('RGB'))
        canvas.save(tmp/f'split{n:03}.png', compress_level=1)
    subprocess.run(FFMPEG + ['-n', '-framerate', '24', '-i', tmp/'split%03d.png', '-an',
                              '-vf', 'scale=out_color_matrix=bt709', '-c:v', 'libx264',
                              '-crf', '15', '-pix_fmt', 'yuv420p', '-colorspace', 'bt709',
                              '-color_primaries', 'bt709', '-color_trc', 'bt709',
                              '-movflags', '+faststart', output], check=True)


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('plates', type=Path)
    parser.add_argument('presenter', type=Path)
    parser.add_argument('output', type=Path)
    args = parser.parse_args()
    if args.output.exists():
        parser.error('Choose a new output path')
    with TemporaryDirectory() as directory:
        compose(args.plates, args.presenter, args.output, Path(directory))
