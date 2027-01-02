import { chromium } from "playwright-core";
const b = await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
const ctx = await b.newContext({ storageState: ".auth.json", viewport: { width: 1110, height: 697 } });
const p = await ctx.newPage();
for (const u of ["/app/track"]) {
  await p.goto("http://localhost:3000" + u, { waitUntil: "networkidle" });
  const t = await p.evaluate(() => document.body.innerText.replace(/\n+/g, " | "));
  console.log("#", u, "\n", t.slice(0, 420), "\n");
}
await b.close();
