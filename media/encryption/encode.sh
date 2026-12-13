#!/bin/sh
set -eu
ffmpeg -loglevel error -y -framerate 24 -i "$1/%05d.png" -i "$2/mix.wav" -vf scale=out_color_matrix=bt709 -c:v libx264 -preset veryfast -crf 16 -pix_fmt yuv420p -colorspace bt709 -color_primaries bt709 -color_trc bt709 -c:a aac -b:a 96k -movflags +faststart -metadata title='Four bits, sixteen possibilities | Cypher Research' cypher-encryption.mp4
