import { chromium } from "@playwright/test";
const base = process.argv[2];
if (!base) throw new Error("Pass the deployed prototype URL.");
const browser = await chromium.launch({
  executablePath: process.env.CI
    ? undefined
    : "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  headless: true,
});
try {
  const context = await browser.newContext();
  const page = await context.newPage();
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  const failed = [];
  page.on("response", (r) => {
    if (r.status() >= 400) failed.push(`${r.status()} ${r.url()}`);
  });
  const response = await page.goto(base, { waitUntil: "networkidle" });
  if (response?.status() !== 200)
    throw new Error(`Homepage status ${response?.status()}`);
  for (const width of [320, 390, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    for (const route of [
      "home",
      "planner",
      "alerts",
      "recommendation",
      "driving",
      "dms",
      "operator",
      "testing",
      "about",
    ]) {
      await page.goto(`${base}#/${route}`);
      await page.locator("main h1").waitFor();
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth > innerWidth,
      );
      if (overflow)
        throw new Error(`Horizontal overflow: ${route} at ${width}px`);
    }
  }
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto(`${base}#/operator`);
  const dms = await context.newPage();
  await dms.goto(`${base}#/dms`);
  const planner = await context.newPage();
  await planner.goto(`${base}#/planner`);
  await page.getByRole("button", { name: "35 menit", exact: true }).click();
  if (!(await dms.getByTestId("dms-board").innerText()).includes("20 MENIT"))
    throw new Error("Draft leaked");
  await page
    .getByRole("button", { name: "Validasi data", exact: true })
    .click();
  await page
    .getByRole("button", { name: "Publish ke Travoy & DMS", exact: true })
    .click();
  await dms.getByTestId("dms-board").filter({ hasText: "35 MENIT" }).waitFor();
  await planner
    .getByTestId("total-estimate")
    .filter({ hasText: "115" })
    .waitFor();
  await page.getByRole("button", { name: "Selesai", exact: true }).click();
  await page
    .getByRole("button", { name: "Validasi data", exact: true })
    .click();
  await page
    .getByRole("button", { name: "Publish ke Travoy & DMS", exact: true })
    .click();
  await dms
    .getByTestId("dms-board")
    .filter({ hasText: "PEKERJAAN SELESAI" })
    .waitFor();
  await planner
    .getByTestId("total-estimate")
    .filter({ hasText: "80" })
    .waitFor();
  await page.goto(base);
  await page.screenshot({ path: "/tmp/sifa-live-desktop.png", fullPage: true });
  if (errors.length || failed.length)
    throw new Error(JSON.stringify({ errors, failed }));
  console.log(
    JSON.stringify({
      url: base,
      homepage: 200,
      screens: 9,
      widths: [320, 390, 1440],
      draftIsolation: true,
      crossTabSync: true,
      delay35: true,
      completion: true,
      consoleErrors: errors.length,
      failedResponses: failed.length,
    }),
  );
} finally {
  await browser.close();
}
