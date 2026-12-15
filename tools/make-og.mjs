// Rebuilds og.png, the 1200x630 link preview image, from tools/og-image.html.
// No personal information goes in that file; it is the same card every visitor's link shows.
//   node tools/make-og.mjs        (needs Playwright; in this repo's dev container it is already there)
import { chromium } from "playwright";
import path from "node:path";
import { fileURLToPath } from "node:url";
const here = path.dirname(fileURLToPath(import.meta.url));
const b = await chromium.launch();
const pg = await b.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 });
await pg.goto("file://" + path.join(here, "og-image.html"));
await pg.waitForTimeout(400);
await pg.screenshot({ path: path.join(here, "..", "og.png") });
await b.close();
console.log("wrote og.png");
