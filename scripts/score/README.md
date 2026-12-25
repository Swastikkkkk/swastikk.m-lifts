# Score
1. Sparse-clone VSCO-2-CE to `DL/vsco` and SalamanderGrandPiano to `DL/sal` (velocity layers 2, 4, 6, 8, 10, 13).
2. `pip install numpy scipy soundfile matplotlib`, then `python3 survey.py DL samples.json`. It measures the true pitch of every note; the VSCO names are an octave low and one is mislabelled.
3. `SCORE_DL=DL SCORE_IDX=samples.json python3 score.py WAV [ids]`, then `TERSER=path ./build.sh WAV ../../public/assets/score`.
4. `python3 verify.py ../../public/assets/score WAV` and `python3 check.py WAV PNG_DIR ids`.
`player.js` is the readable source of `public/engines/score.js`.
