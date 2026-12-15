import assert from "node:assert/strict";
import { chromium } from "playwright-core";

import { summarize } from "../src/pages/MoodAnalytics/summary.js";

const counts = {
  excited: 8,
  happy: 12,
  neutral: 3,
  sad: 2,
  angry: 1,
  anxious: 2,
};

assert.equal(summarize({}).happyRate, 0);
assert.equal(summarize({ sad: 1, happy: 1 }).common.length, 2);

const browser = await chromium.launch({ channel: "msedge", headless: true });

try {
  const page = await browser.newPage();
  page.setDefaultTimeout(5000);

  await page.addInitScript(() => sessionStorage.setItem("token", "test"));

  await page.route("**/api/auth/me", (route) =>
    route.fulfill({ json: { data: { fullName: "Lan" } } }),
  );

  let firstMonth;

  await page.route("**/api/diaries/me/moods?*", (route) => {
    const month = new URL(route.request().url()).searchParams.get("month");
    firstMonth ??= month;

    return route.fulfill({
      json: { data: month === firstMonth ? counts : {} },
    });
  });

  await page.goto("http://localhost:5173/#moods");
  await page.locator(".mood-bars").waitFor();

  assert.deepEqual(await page.locator(".mood-totals dd").allTextContents(), [
    "28",
    "71%",
    "😊",
  ]);

  assert.deepEqual(
    await page.locator(".mood-bar strong").allTextContents(),
    Object.values(counts).map(String),
  );

  for (const width of [1200, 375, 320]) {
    await page.setViewportSize({ width, height: 820 });
    assert(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    );
  }

  await page.getByRole("button", { name: "Tháng trước" }).click();
  await page.locator(".mood-empty").waitFor();

  await page.getByRole("button", { name: "Tháng sau" }).click();
  await page.locator(".mood-ring").waitFor();

  console.log("Mood analytics OK");
} finally {
  await browser.close();
}
