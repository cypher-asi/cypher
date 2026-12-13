# Sixteen paths

[Play the 16.125-second alternate shot](preview3d.mp4). Source frames 1058 through 1444 inclusive. A low push along the gold rails cuts to the opposite bank as the message changes from 0000 to 1111. The camera rises overhead to show all sixteen explanations for the same 1101. Front-facing tiles keep the result readable throughout. The typography and captions follow `film.py`.

## Local rebuild

From this directory with Linux, Python, Pycairo 1.29.2, Fontconfig and FFmpeg:

```sh
work=$(mktemp -d)
python3 preview3d.py "$work/test" preview
python3 preview3d.py "$work/frames"
ffmpeg -framerate 24 -start_number 1058 -i "$work/frames/%05d.png" -i cypher-encryption.mp4 \
  -map 0:v -map 1:a -af 'atrim=start_sample=1058000:end_sample=1445000,asetpts=PTS-STARTPTS' \
  -vf scale=out_color_matrix=bt709 -colorspace bt709 -color_primaries bt709 -color_trc bt709 \
  -c:v libx264 -crf 16 -pix_fmt yuv420p -c:a aac -b:a 96k -movflags +faststart "$work/preview3d.mp4"
ffmpeg -xerror -v error -i "$work/preview3d.mp4" -f null -
```

Cairo perspective projection with vector antialiasing, direct display colors and no stochastic samples or tone mapping. Tested 33 half-size frames. Full PNG sequence in `/tmp/cy3-final` during production; render and encode took 21 seconds locally, $0.

## Automated checks

All 16 messages occur once and each has exactly one key yielding 1101. PNG caption regions formed three runs of 129 frames as scheduled. FFprobe confirmed 387 frames at 1920×1080 and matching zero starts and 16.125-second durations. The decoded mono audio correlated 0.99969 with the corresponding 387,000 master samples at zero offset. Full FFmpeg decode passed. No subjective playback review.
