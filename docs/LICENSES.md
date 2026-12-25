# Assets in the driving world

`public/assets/world/*.webp` (grass, gravel, rock, asphalt, bark, leaves, road, noise, water) are drawn by
`scripts/bake-world.py` from noise and geometry. No photograph or third-party picture is used, so nothing
needs a licence or a credit. Run the script again to rebuild them; the seed is fixed.

## Skies
`sky-late.webp` and `sky-grey.webp` are cut from "Wasteland Clouds (Pure Sky)" and "Aristea Wreck (Pure Sky)" by Poly Haven
(polyhaven.com, CC0 1.0), toned and enlarged with `scripts/world/sky.py`.

## The player's car
"Car Concept" by Eric Chadwick, (c) 2024 Darmstadt Graphics Group GmbH, licensed CC BY 4.0
(creativecommons.org/licenses/by/4.0), from Khronos glTF-Sample-Assets, itself made from a CC0 model by Unity Fan.
Changed: simplified, merged, narrowed, relit, new tyres, plates and tail light, and all logos removed (the licence does not
cover them). The credit ships with the files in `public/assets/drive/CREDITS.txt` and has to stay visible to visitors.
