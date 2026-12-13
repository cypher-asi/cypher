"""Run from this directory: python render.py (Pillow, g++, ffmpeg)."""
from concurrent.futures import ProcessPoolExecutor
from functools import lru_cache
from pathlib import Path
import subprocess as sp
import sys
from PIL import Image, ImageChops, ImageDraw, ImageFilter, ImageFont

out = Path('/tmp/xor-centered-frames')
out.mkdir(exist_ok=True)
white, gold, muted = (242,244,249), (255,219,159), (152,167,186)

@lru_cache(None)
def face(size, sans):
    font = ImageFont.truetype('../fonts/' + ('Inter' if sans else 'JetBrainsMono') + '.ttf', size)
    font.set_variation_by_axes([24, 500] if sans else [490])
    return font

@lru_cache(None)
def mark(scale):
    # Cut in the black gap before the Y of the site's wordmark.
    with Image.open('../../../apps/website/public/images/brand/cypher-wordmark.png') as source:
        mask = source.crop((43, 74, 270, 260)).convert('L')
    return mask.resize((100*scale, 82*scale), Image.Resampling.LANCZOS)

def opening(im, i, scale):
    if i < 60:
        card = Image.new('RGB', im.size, (1, 1, 2))
        if i < 26:
            title, font, alpha = 'CYPHER RESEARCH', face(56*scale, True), min(1, (26-i)/5)
        else:
            title, font, alpha = 'XOR 4 BYTES', face(76*scale, False), min(1, (i-26)/5, (56-i)/6)
        # Center the ink rather than the font's advance or baseline.
        mask = Image.new('L', im.size)
        ImageDraw.Draw(mask).text((im.width//2, im.height//2), title, font=font, anchor='mm', fill=255)
        ink = mask.crop(mask.getbbox())
        pos = (im.width//2 - (ink.width+1)//2, im.height//2 - (ink.height+1)//2)
        card.paste(white, pos, ink.point(lambda v: v*max(0, alpha)))
        im = Image.blend(card, im, max(0, (i-56)/4))
    im.paste(gold, (66*scale, 30*scale), mark(scale))
    ImageDraw.Draw(im).text((1854*scale, 65*scale), 'CYPHER RESEARCH',
                            font=face(26*scale, True), fill=white, anchor='rm')
    return im

def frame(i):
    t = i / 24
    result = sp.run([out/'lens', str(i), '2'], capture_output=True, check=True)
    scene = Image.frombytes('RGB', (1400,860), result.stdout)
    x,y = map(float,result.stderr.split())
    lights = scene.resize((350,215)).point(lambda c:max(0,c-48))
    for blur, gain in [(3,.19),(16,.24)]:
        scene = ImageChops.add(scene, lights.filter(ImageFilter.GaussianBlur(blur)).point(lambda c:c*gain).resize(scene.size))
    im = Image.new('RGB',(1920,1080),(1,1,2))
    im.paste(scene,(520,100))
    composite(im, i, x, y).save(out/f"{i:03}.png", compress_level=1)

def composite(im, i, x, y):
    t = i / 24
    scale = im.width // 1920
    if not scale or im.size != (1920*scale, 1080*scale):
        raise ValueError('Expected an integer multiple of 1920x1080')
    def coords(*values):
        return tuple(v*scale for v in values)
    overlay = Image.new('RGBA',im.size)
    d = ImageDraw.Draw(overlay)
    def text(x,y,s,size,col=white,sans=False,a=1):
        if a <= 0: return
        d.text(coords(x,y),s,font=face(size*scale,sans),fill=(*col,round(255*a)),anchor='mm')
    def fade(start):
        return min(1,max(0,(t-start)*3))
    text(153,177,'MESSAGE',27,muted)
    text(302,177,'XOR',27,muted)
    text(432,177,'KEY',27,gold)
    for n in range(16):
        m=(11+n)%16
        start=4.7+n*.29 if n else -1
        a=fade(start)
        yy=233+45*n
        if a:
            text(153,yy,f'{m:04b}',36,white,a=a)
            ink=(*muted,int(255*a))
            d.ellipse(coords(290,yy-12,314,yy+12),outline=ink,width=2*scale)
            d.line(coords(302,yy-11,302,yy+11),ink,2*scale)
            d.line(coords(291,yy,313,yy),ink,2*scale)
            text(432,yy,f'{m^13:04b}',36,gold,a=a)
            d.ellipse(coords(520,yy-5,530,yy+5),fill=(*gold,int(255*a)))
    for j,s in enumerate(['Same bits give 0.','Different bits give 1.']):
        text(287,486+j*54,s,32,white,True,1-fade(4.5))
    text(x+520,y+296,'1101',72,gold,a=fade(3.2))
    text(x+520,y+364,'CIPHERTEXT',25,muted,a=fade(3.2))
    for start,end,s in [(-1,4.6,'1011 XOR 0110 gives 1101.'),(4.7,10,'Change the message. Choose the key that flips just the right bits.'),(10.1,15,'All sixteen pairs produce the same ciphertext.'),(15.1,21,'With a fresh, secret, uniformly random key, 1101 reveals nothing about the message.')]:
        if start<=t<=end:
            text(960,1014,s,30,white,True,min(fade(start),min(1,(end-t)*3)))
    im.paste(overlay,mask=overlay.getchannel('A'))
    return opening(im, i, scale)

if __name__ == '__main__':
    sp.run(['g++','-O3','-ffast-math','lens.cpp','-o',out/'lens'],check=True)
    with ProcessPoolExecutor(4) as pool:
        list(pool.map(frame, map(int,sys.argv[1:]) if sys.argv[1:] else range(480)))
    if len(sys.argv)==1:
        sp.run(['ffmpeg','-loglevel','error','-y','-framerate','24','-i',out/'%03d.png','-frames:v','480','-vf','scale=out_color_matrix=bt709','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-c:v','libx264','-preset','fast','-crf','15','-pix_fmt','yuv420p','-movflags','+faststart','xor-centered.mp4'],check=True)
