import { test, expect } from "@playwright/test";
test("operator draft isolation, validation, 20 to 35, completion, cross-tab sync and persistence", async ({
  page,
  context,
}) => {
  await page.goto("/#/operator");
  const dms = await context.newPage();
  await dms.goto("/#/dms");
  const travoy = await context.newPage();
  await travoy.goto("/#/planner");
  await expect(travoy.getByTestId("total-estimate")).toContainText("100");
  await expect(dms.getByTestId("dms-board")).toContainText("20 MENIT");
  await page.getByLabel("Kilometer", { exact: true }).fill("41");
  await page
    .getByLabel("Estimasi tambahan perjalanan", { exact: true })
    .fill("35");
  await page.getByRole("button", { name: "Simpan draft", exact: true }).click();
  await expect(
    page.getByRole("button", { name: "Publish ke Travoy & DMS" }),
  ).toBeDisabled();
  await expect(dms.getByTestId("dms-board")).toContainText("KM 39");
  await expect(dms.getByTestId("dms-board")).toContainText("20 MENIT");
  await page
    .getByRole("button", { name: "Validasi data", exact: true })
    .click();
  await page.getByRole("button", { name: "Publish ke Travoy & DMS" }).click();
  await expect(dms.getByTestId("dms-board")).toContainText("KM 41");
  await expect(dms.getByTestId("dms-board")).toContainText("35 MENIT");
  await expect(travoy.getByTestId("total-estimate")).toContainText("115");
  await travoy.reload();
  await expect(travoy.getByTestId("total-estimate")).toContainText("115");
  await travoy.getByRole("button", { name: /Berangkat lebih awal/ }).click();
  await expect(
    travoy.getByText("Rencana dipilih: berangkat 05.55 WIB"),
  ).toBeVisible();
  await page
    .getByLabel("Status pekerjaan", { exact: true })
    .selectOption("completed");
  await page
    .getByRole("button", { name: "Validasi data", exact: true })
    .click();
  await page.getByRole("button", { name: "Publish ke Travoy & DMS" }).click();
  await expect(dms.getByTestId("dms-board")).toContainText("PEKERJAAN SELESAI");
  await expect(dms.getByTestId("dms-board")).not.toContainText("DITUTUP");
  await expect(travoy.getByTestId("total-estimate")).toContainText("80");
  await travoy.goto("/#/alerts");
  await expect(
    travoy.getByRole("heading", {
      name: "Tidak ada pemeliharaan aktif pada rencana ini",
    }),
  ).toBeVisible();
  await travoy.getByRole("button", { name: "Selesai", exact: true }).click();
  await expect(
    travoy.getByRole("heading", { name: /Pekerjaan telah selesai/ }),
  ).toBeVisible();
});
test("new draft remains private, invalid dates rejected, scheduled differs from active", async ({
  page,
}) => {
  await page.goto("/#/operator");
  await page
    .getByRole("button", { name: "Tambah pekerjaan", exact: true })
    .click();
  await expect(
    page.getByText("Pekerjaan ini belum dipublikasikan."),
  ).toBeVisible();
  const start = await page
    .getByLabel("Mulai pekerjaan", { exact: true })
    .inputValue();
  await page
    .getByLabel("Estimasi selesai pekerjaan", { exact: true })
    .fill(start);
  await page
    .getByRole("button", { name: "Validasi data", exact: true })
    .click();
  await expect(page.getByRole("alert")).toContainText(
    "Waktu selesai harus setelah waktu mulai",
  );
  await page
    .getByLabel("Estimasi selesai pekerjaan", { exact: true })
    .fill(start.slice(0, 10) + "T12:00");
  await page
    .getByLabel("Status pekerjaan", { exact: true })
    .selectOption("scheduled");
  await page
    .getByRole("button", { name: "Validasi data", exact: true })
    .click();
  await page.getByRole("button", { name: "Publish ke Travoy & DMS" }).click();
  await expect(page.getByTestId("dms-board")).toContainText(
    "RENCANA PEKERJAAN",
  );
  await expect(page.getByTestId("dms-board")).not.toContainText("DITUTUP");
});
test("testing records actual answers with timer, exports CSV, reset retains results", async ({
  page,
}) => {
  await page.goto("/#/testing");
  await expect(
    page.getByRole("button", { name: "Export CSV (0)" }),
  ).toBeDisabled();
  await page.getByRole("button", { name: "Mulai timer", exact: true }).click();
  await page.waitForTimeout(1100);
  await page
    .getByRole("button", { name: "Hentikan timer", exact: true })
    .click();
  await page.getByLabel("Kode peserta", { exact: true }).fill("TEST-P01");
  await page
    .locator('[name="understanding"]')
    .fill("Pengujian otomatis: memahami lajur kanan ditutup.");
  await page.locator('[name="decision"]').fill("Berangkat lebih awal.");
  await page.locator('[name="consistency"]').fill("Informasi sama.");
  await page.locator('[name="trust"]').selectOption("4");
  await page.locator('[name="ease"]').selectOption("5");
  await page
    .getByRole("button", { name: "Simpan hasil pengujian lokal" })
    .click();
  await expect(page.getByRole("status")).toContainText(
    "Jawaban tersimpan lokal",
  );
  const downloadPromise = page.waitForEvent("download");
  await page.getByRole("button", { name: "Export CSV (1)" }).click();
  const download = await downloadPromise;
  expect(download.suggestedFilename()).toMatch(/sifa-user-testing/);
  await page.getByRole("button", { name: "Reset Demo", exact: true }).click();
  await page
    .getByRole("dialog")
    .getByRole("button", { name: "Reset Demo", exact: true })
    .click();
  await page.goto("/#/testing");
  await expect(
    page.getByRole("button", { name: "Export CSV (1)" }),
  ).toBeEnabled();
});
test("all screen links, schematic controls, detail sheet, choices, driving and storyboard work", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto("/");
  await page
    .getByRole("button", { name: "Rencanakan perjalanan", exact: true })
    .click();
  await expect(page.getByTestId("total-estimate")).toContainText("100");
  await page
    .getByRole("button", { name: "Perbesar peta", exact: true })
    .click();
  await page.getByRole("button", { name: "Lihat pemeliharaan KM 39" }).click();
  await page.getByRole("button", { name: /KM 39 •/ }).click();
  await expect(page).toHaveURL(/alerts/);
  await page.getByRole("button", { name: "Lihat detail pemeliharaan" }).click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.getByRole("button", { name: "Tutup dialog" }).click();
  for (const hash of [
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
    await page.goto("/#/" + hash);
    await expect(page.locator("main")).toBeVisible();
    await expect(page.locator("h1")).toBeVisible();
  }
  await page.goto("/#/driving");
  await page.getByRole("button", { name: "Mulai simulasi perjalanan" }).click();
  await expect(
    page.getByRole("heading", { name: "Lajur kanan ditutup", exact: true }),
  ).toBeVisible();
  await page
    .getByRole("button", { name: "Akhiri simulasi saat berhenti" })
    .click();
  await page.getByRole("button", { name: "Start Demo", exact: true }).click();
  for (let i = 1; i < 6; i++)
    await page
      .getByRole("button", { name: "Adegan berikutnya", exact: true })
      .click();
  await expect(
    page.getByRole("heading", {
      name: "Lebih siap menghadiri rapat",
      exact: true,
    }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Before SIFA", exact: true }).click();
  await expect(
    page.getByRole("heading", { name: "Berangkat seperti biasa", exact: true }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Tutup demo" }).click();
  expect(errors).toEqual([]);
});
test("mobile widths have no horizontal overflow on every screen", async ({
  page,
}) => {
  for (const width of [320, 390, 768, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    for (const hash of [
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
      await page.goto("/#/" + hash);
      await expect(page.locator("main")).toBeVisible();
      const sizes = await page.evaluate(() => ({
        scroll: document.documentElement.scrollWidth,
        width: window.innerWidth,
      }));
      expect(sizes.scroll, `${width}px ${hash}`).toBeLessThanOrEqual(
        sizes.width,
      );
    }
  }
});
test("storage event fallback works when BroadcastChannel is unavailable", async ({
  context,
  page,
}) => {
  await context.addInitScript(() => {
    Object.defineProperty(window, "BroadcastChannel", { value: undefined });
  });
  await page.goto("/#/operator");
  const other = await context.newPage();
  await other.goto("/#/dms");
  await page.getByRole("button", { name: "35 menit", exact: true }).click();
  await page
    .getByRole("button", { name: "Validasi data", exact: true })
    .click();
  await page.getByRole("button", { name: "Publish ke Travoy & DMS" }).click();
  await expect(other.getByTestId("dms-board")).toContainText("35 MENIT");
});
test("corrupt local data recovers to safe simulation seed", async ({
  page,
}) => {
  await page.addInitScript(() =>
    localStorage.setItem("travoy-sifa-v1", '{"version":1,"events":[]}'),
  );
  await page.goto("/#/planner");
  await expect(page.getByTestId("total-estimate")).toContainText("100");
});
