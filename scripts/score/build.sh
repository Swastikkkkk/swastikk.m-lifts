#!/bin/sh
# build.sh WAV_DIR SITE_SCORE_DIR : encode the rendered wavs and write score.json
set -e
W=$1; D=$2; mkdir -p "$D"; FF=${FFMPEG:-/usr/local/bin/ffmpeg}
for f in joke ego arms nobody platform floor now hit lamp cut swell heart; do
  Q=6; C=14500; case $f in arms|now|ego) Q=6.5;; hit|lamp) Q=5;; joke|platform|nobody|floor) Q=7;; esac
  "$FF" -v error -y -i "$W/$f.wav" -c:a libmp3lame -q:a $Q -cutoff $C -joint_stereo 1 -map_metadata -1 -id3v2_version 0 "$D/$f.mp3"
done
python3 - "$W" "$D" <<'P'
import json,sys
W,D=sys.argv[1:]; j=lambda f:json.load(open(f'{W}/{f}.json'))['meta']
o=dict(parts={f:dict(file=f+'.mp3',**j(f)) for f in 'joke ego arms nobody platform floor now'.split()},shots={f:dict(file=f+'.mp3',**j(f)) for f in 'hit lamp cut swell heart'.split()})
o['shots']['swell']['peak']=2.5
json.dump(o,open(D+'/score.json','w'),separators=(',',':'))
P
# the player: TERSER points at a terser binary
if [ -n "$TERSER" ]; then
  { echo "/* SLScore: init(ctx,dest) load(ids) part(id,fade,cue|sec) hit(name,gain,inSeconds) beat(n) duck(level,sec) stop(sec) mute(bool). Source: scripts/score/player.js */"
    "$TERSER" "$(dirname "$0")/player.js" --ecma 5 -c passes=3 -m; } > "$D/../../engines/score.js"
fi
