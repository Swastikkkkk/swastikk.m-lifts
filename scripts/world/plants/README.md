# Trees and grass, from the scans to the game

Offline only; nothing here ships. Work folder: `/tmp/land` (three 0.160, meshoptimizer 0.21 and sharp from npm in `/tmp/land/npm`).

1. `scene/ktx.cjs SCENE.glb OUT` decodes the pictures of the Pine Forest scene, `scene/ext.mjs OUT mesh...` its meshes, `scene/inst.mjs mesh...` where its twigs hang.
2. `scene/grass.mjs` renders `grass.js` to `grass.png` (saved as `blades.webp`).
3. `boughs.py` lays out `leaves.webp` from the ez-tree sprigs, the tall grass and the bark.
4. `trees.mjs` writes `trees.bin`: trunk line, simplified branches and tuft positions of four scanned trees.

The far pictures of every tree are taken by the game itself at start, from the near model.
