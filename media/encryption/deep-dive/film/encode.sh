set -eu
ffmpeg -v error -xerror -y -framerate 24 -i "$1/%05d.png" -i "$2/mix.wav" \
 -vf scale=out_color_matrix=bt709 -color_primaries bt709 -colorspace bt709 -color_trc bt709 \
 -c:v libx264 -preset veryfast -crf 16 -pix_fmt yuv420p -c:a aac -b:a 112k \
 -metadata:s:a:0 language=eng -movflags +faststart cypher-6m.mp4
