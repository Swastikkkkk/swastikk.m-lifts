# swastikk.m

Powerbuilding coaching site. Photos first, words last: one short line where a line is
needed, and no weights anywhere except once, 230 kg, at the record lift in the film.

**Live:** [swastikk-m.vercel.app](https://swastikk-m.vercel.app)

![swastikk.m social preview](public/assets/og.jpg)

## Run it

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # dist/, pre-rendered to plain HTML
npm run typecheck
```

`/workbench.html?s=Hero,Pricing` in dev renders only the sections you name.

## Where things are

```
src/config.ts            form endpoint, WhatsApp number, Instagram, email
src/lib/stops.ts         the places the menu goes to
src/index.css            design tokens
src/components/system/   Tile, Heading, Button, Photo
src/components/aceternity   adapted Aceternity UI pieces
src/sections/            one file per section, in page order in src/App.tsx
src/sections/Intro.tsx   the opening: a bar is loaded, pulled into his real lift photo, then lights out and up on his arms.
                         Plays once per visit, no weight written on it
src/sections/drive/      the story: launcher, film/ (the story as a film), reader, story.ts (the 13 chapters)
src/sections/apply/      the form; logic.ts holds the questions, payload and WhatsApp hand-off
public/engines/          the 3D parts (three.js, cannon.js): the opening lift and the driving game
                         intro-stage.js holds the camera solved from heroImg.jpg; a new lift photo needs a new solve
public/assets/img/       photos; webp sizes are listed in src/lib/images.ts
backend/code.gs          Google Apps Script: applications and lap times into a Sheet
docs/                    DEPLOY.md, ANALYTICS.md
```

## The story, three ways

- **Drive it:** a 3D road with his photos on roadside boards. Drive it yourself, or watch
  the car drive while the whole film plays, a little under three minutes. Desktop only, and
  only built when someone presses the button.
- **Watch the story:** the film, about two and a half minutes, plays by itself. Tap right or
  left for the next or last shot, hold to pause. Every shot, word and camera move is in
  `src/sections/drive/film/script.ts`; keep the words to a dozen or so short lines. Music
  comes from `public/engines/score.js`.
- **Read it:** a photo book of the 13 chapters, one short line each.

All of them respect `prefers-reduced-motion`.

## Deploy

Vercel builds and deploys every push to `main` (`vercel.json`).

Nothing in the page is private: every visitor downloads it. The real secrets stay
in Google's Apps Script and in the Sheet.
