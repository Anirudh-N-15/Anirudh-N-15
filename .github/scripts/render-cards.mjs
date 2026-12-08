// Screenshots SVG cards with headless Chrome so CSS (animations, transforms,
// fonts) renders exactly as in a browser. Usage:
//   node render-cards.mjs in1.svg out1.png [in2.svg out2.png ...]
import { chromium } from "playwright-core";
import { readFileSync } from "node:fs";

const args = process.argv.slice(2);
if (args.length === 0 || args.length % 2) {
  console.error("usage: render-cards.mjs <in.svg> <out.png> [...]");
  process.exit(1);
}

const browser = await chromium.launch({
  executablePath: process.env.CHROME_PATH || "/usr/bin/google-chrome",
});
const page = await browser.newPage({ deviceScaleFactor: 2 });

for (let i = 0; i < args.length; i += 2) {
  const [src, out] = [args[i], args[i + 1]];
  const svg = readFileSync(src, "utf8");
  await page.setContent(
    `<html><body style="margin:0;background:transparent">${svg}</body></html>`,
  );
  await page.waitForTimeout(2500); // let any entry animations finish
  await page.locator("svg").first().screenshot({ path: out, omitBackground: true });
  console.log(`${src} -> ${out}`);
}

await browser.close();
