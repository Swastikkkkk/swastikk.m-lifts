# Assets in the driving world

Files in `public/assets/world/`. All sources below are CC0 1.0 unless a line says otherwise.

## Ground
Resized, flattened and stored as brightness, relief and colour position by `scripts/world/surfaces.py`.
- `grass.webp`: "Ground037" by ambientCG (ambientcg.com), via the Terrain3D demo.
- `field.webp`: "Aerial Grass Rock" by Rob Tuytel, Poly Haven.
- `hill.webp`: "Aerial Rocks 02" by Rob Tuytel, Poly Haven.
- `straw.webp`: "Forest Leaves 04", Poly Haven, from the Pine Forest scene.
- `gravel.webp`: "Rocky Trail", Poly Haven.
- `rock.webp`: "Rock Face 03" by Dario Barresi and Rico Cilliers, Poly Haven.
- `asphalt.webp`: "Asphalt 02", Poly Haven, cropped between the cracks and made to tile.
- `blades.webp`: our own grass clumps, modelled and rendered by `scripts/world/plants/grass.js`.
- `road`: our own patches and wear, `scripts/world/road.py`. `noise`, `water`: drawn from noise by `scripts/bake-world.py`. Nothing to credit.

## Trees
- `trees.bin`: trunks, branches and tuft positions of two firs and two pines from "Pine Forest" by Poly Haven (CC0 1.0),
  simplified by `scripts/world/plants/trees.mjs`. `bark.webp` is the fir bark of the same scene.
- `leaves.webp`: boughs and shrubs laid out by `scripts/world/plants/boughs.py` from the pine, oak and ash sprigs of
  ez-tree, Copyright (c) 2024 Daniel Greenheck, MIT licence (github.com/dgreenheck/ez-tree):
  "The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software."

## Skies
`sky-late.webp` and `sky-grey.webp` are cut from "Wasteland Clouds (Pure Sky)" and "Aristea Wreck (Pure Sky)" by Poly Haven
(polyhaven.com, CC0 1.0), toned and enlarged with `scripts/world/sky.py`.

## The player's car
"Car Concept" by Eric Chadwick, (c) 2024 Darmstadt Graphics Group GmbH, licensed CC BY 4.0
(creativecommons.org/licenses/by/4.0), from Khronos glTF-Sample-Assets, itself made from a CC0 model by Unity Fan.
Changed: simplified, merged, narrowed, relit, new tyres, plates and tail light, and all logos removed (the licence does not
cover them). The credit ships with the files in `public/assets/drive/CREDITS.txt` and has to stay visible to visitors.

# The film score
Files in `public/assets/score/`, written and rendered by `scripts/score/` (`survey.py`, `score.py`, `build.sh`). The music is our own.
- Strings, horns, drums, cymbals: "VS Chamber Orchestra: Community Edition" (VSCO 2 CE) by Versilian Studios, recorded by Sam Gossner
  and Simon Dalzell, cut by Elan Hickler. CC0 1.0 (github.com/sgossner/VSCO-2-CE, `LICENSE`). No credit needed.
- Piano: "Salamander Grand Piano V3" by Alexander Holm, CC BY 3.0 (creativecommons.org/licenses/by/3.0), from
  github.com/sfzinstruments/SalamanderGrandPiano (`LICENSE`). Changed: repitched, filtered, compressed, mixed with a hall.
  The credit ships in `public/assets/score/CREDITS.txt` and has to stay visible to visitors, for example:
  "Piano: Salamander Grand Piano by Alexander Holm, CC BY 3.0".
- The hall is computed, not recorded. Nothing to credit.
