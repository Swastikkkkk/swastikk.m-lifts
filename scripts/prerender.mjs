/* Renders the page to HTML at build time, so it paints and is readable before any script runs. */
import { build } from "vite";
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";

const out = path.resolve("node_modules/.prerender");
await build({ logLevel: "error", publicDir: false, build: { ssr: "src/prerender.tsx", outDir: out, emptyOutDir: true } });
const file = fs.readdirSync(out).find((f) => /^prerender\.m?js$/.test(f));
const { render } = await import(pathToFileURL(path.join(out, file)).href);
const page = path.resolve("dist/index.html");
const html = fs.readFileSync(page, "utf8");
if (!html.includes("<!--app-->")) throw new Error("no <!--app--> slot in dist/index.html");
const body = render();
fs.writeFileSync(page, html.replace("<!--app-->", () => body));
console.log(`prerendered ${(body.length / 1024).toFixed(0)} KB of html`);
