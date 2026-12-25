/* ==========================================================================
   V.I.S.I.O.N. — Standalone Obscura + Playwright Automation Runner
   Connects Playwright to the open-source Obscura browser via CDP.

   Setup:
     1) Start Obscura:   obscura serve --port 9222
     2) Install client:  npm install playwright
     3) Run example:     node browser-runner.js https://example.com
   ========================================================================== */

const { chromium } = require('playwright');

const CDP_URL = process.env.OBSCURA_CDP_URL || 'http://127.0.0.1:9222';
const targetUrl = process.argv[2] || 'https://example.com';

async function main() {
  console.log(`Connecting Playwright to Obscura CDP at ${CDP_URL}...`);
  const browser = await chromium.connectOverCDP(CDP_URL);
  try {
    const context = browser.contexts()[0] || (await browser.newContext());
    const page = context.pages()[0] || (await context.newPage());
    await page.goto(targetUrl, { waitUntil: 'domcontentloaded', timeout: 30000 });
    const title = await page.title();
    const text = await page.evaluate(() => (document.body?.innerText || '').trim().slice(0, 1200));
    console.log(`\nTITLE: ${title}\nURL:   ${page.url()}\n\n${text}\n`);
  } finally {
    // Disconnects cleanly while leaving `obscura serve` running
    await browser.close();
  }
}

main().catch((err) => {
  console.error('Obscura + Playwright error:', err.message);
  process.exit(1);
});
