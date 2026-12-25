# swastikk.m

Powerbuilding coaching site. The page is the bar: scrolling loads a competition
deadlift, one pair of plates per section, from an empty 20 kg bar to 230 kg.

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
src/lib/plates.ts        the plate system: colours, weights, the 8 stops (= 230 kg)
src/index.css            design tokens
src/components/system/   Tile, Heading, StopTag, Button, Photo, plates
src/components/aceternity, reactbits   adapted Aceternity UI and React Bits pieces
src/sections/            one file per section, in page order in src/App.tsx
src/sections/drive/      the story: launcher, film/ (the story as a film), reader, story.ts (the 13 chapters)
src/sections/apply/      the form; logic.ts holds the questions, payload and WhatsApp hand-off
public/engines/          the 3D parts (three.js, cannon.js): opening lift, driving game
                         intro-stage.js holds the camera solved from heroImg.jpg; a new hero photo needs a new solve
public/assets/img/       photos; webp sizes are listed in src/lib/images.ts
backend/code.gs          Google Apps Script: applications and lap times into a Sheet
docs/                    DEPLOY.md, ANALYTICS.md
```

## The story, three ways

- **Start engine:** a 3D road with his 13 chapters on roadside boards, told line by line
  as you pass. Drive it yourself, or ride along: the car drives and the whole story takes
  a little over four minutes. Desktop only, and only built when someone presses the button.
- **Watch the story:** the same story as a film, made for phones: seven parts, about three
  minutes, plays by itself. Tap right or left for the next or last shot, hold to pause. Five
  times it hands you the bar (press and hold); leave it alone and it lifts itself. Every shot,
  word and camera move is in `src/sections/drive/film/script.ts`. Music comes from
  `public/engines/score.js` if it is there.
- **Read it:** a photo book of the 13 chapters.

All of them respect `prefers-reduced-motion`.

## Deploy

Vercel builds and deploys every push to `main` (`vercel.json`).

Nothing in the page is private: every visitor downloads it. The real secrets stay
in Google's Apps Script and in the Sheet.
