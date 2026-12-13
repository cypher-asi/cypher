"""Run with bpy 4.5.3 on the test pod, in a fresh working directory."""
import argparse
from pathlib import Path
from time import monotonic
import bpy

parser = argparse.ArgumentParser()
parser.add_argument('stage', choices=['probe', 'remaining'])
args = parser.parse_args()
bpy.ops.wm.open_mainfile(filepath=str(Path('xor-test.blend').resolve()))
s = bpy.context.scene
r = s.render
if (s.frame_start, s.frame_end, r.resolution_x, r.resolution_y, r.resolution_percentage,
        r.fps, s.cycles.samples) != (168, 407, 3840, 2160, 100, 24):
    raise ValueError('Unexpected scene settings')
prefs = bpy.context.preferences.addons['cycles'].preferences
for backend in ('OPTIX', 'CUDA'):
    prefs.compute_device_type = backend
    prefs.refresh_devices()
    for device in prefs.devices:
        device.use = device.type == backend
    if prefs.has_active_device():
        break
else:
    raise RuntimeError('No NVIDIA GPU available')
print(backend, [d.name for d in prefs.devices if d.use], flush=True)
s.cycles.device = 'GPU'
s.cycles.denoising_use_gpu = True
plates = Path('plates').resolve()
plates.mkdir(exist_ok=True)
if args.stage == 'remaining' and not (plates / '0308.png').exists():
    raise RuntimeError('Run and review probe first')
frames = [308] if args.stage == 'probe' else [i for i in range(168, 408) if i != 308]
for frame in frames:
    start = monotonic()
    s.frame_set(frame)
    r.filepath = str(plates / f'{frame:04}.png')
    if bpy.ops.render.render(write_still=True) != {'FINISHED'}:
        raise RuntimeError(f'Failed frame {frame}')
    print('Elapsed', frame, monotonic()-start, flush=True)
