import { chromium } from "@playwright/test";
const browser = await chromium.launch({
  executablePath:
    "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  headless: true,
});
const page = await browser.newPage({ viewport: { width: 1440, height: 1100 } });
await page.goto("http://127.0.0.1:5173/");
await page.screenshot({ path: "/tmp/sifa-desktop.png", fullPage: true });
await page.setViewportSize({ width: 390, height: 844 });
await page.waitForTimeout(300);
await page.screenshot({ path: "/tmp/sifa-mobile.png", fullPage: true });
await page.goto("http://127.0.0.1:5173/#/operator");
await page.screenshot({ path: "/tmp/sifa-operator.png", fullPage: true });
await browser.close();
