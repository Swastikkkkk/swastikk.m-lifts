# Going live

Push to `main`. Vercel runs `npm install` and `npm run build` and serves `dist/`
(all set in `vercel.json`). Any other static host works too: build, then upload `dist/`.

## The applications sheet

1. `sheets.new`, name it **Swastik Lifts**
2. **Extensions → Apps Script**, delete the sample, paste all of `backend/code.gs`
3. Set `SECRET_KEY` to match the one in `src/config.ts`. Set `NOTIFY_EMAIL` if you
   want an email per application.
4. **Deploy → New deployment → Web app.** *Execute as* **Me**, *Who has access*
   **Anyone**. Approve the prompt, copy the `/exec` URL.
5. Put that URL in `SL_CFG.SCRIPT_URL` in `src/config.ts`. Push again.

Run `selfTest()` once from the Apps Script editor first. It confirms the sheet
wiring without involving the website.

**After any edit to `code.gs`** you must do **Deploy → Manage deployments → edit
→ Version: New version**, or the live URL keeps serving the old code.

If the endpoint is down nothing is lost: applications save on the visitor's
device, retry on their next visit, and hand off over WhatsApp with every answer filled in.

## A custom domain

Add it in the Vercel project, then replace `https://swastikk-m.vercel.app` in
`index.html`, `public/robots.txt` and `public/sitemap.xml`.

## Changing things

- Prices and plan copy: `src/sections/pricing/data.ts`. The plan names in the form are
  in `src/sections/apply/logic.ts` and end up in the Sheet, so change both.
- WhatsApp number, Instagram, email: `src/config.ts`.
- The story: `src/sections/drive/film/script.ts` (the film), `src/sections/drive/story.ts` (the reader) and the `JOURNEY` list in
  `public/engines/drive.js` (the boards on the road).
- Photos: put the jpg in `public/assets/img/`, export webp at the widths listed in
  `src/lib/images.ts`.
