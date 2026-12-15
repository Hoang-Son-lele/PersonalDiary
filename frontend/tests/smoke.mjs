import { chromium } from "playwright-core";
import assert from "node:assert/strict";
const browser = await chromium.launch({ channel: "msedge", headless: true });
try {
  const page = await browser.newPage();
  page.setDefaultTimeout(5000);
  page.on("pageerror", console.error);
  const user = { _id: "user", fullName: "Lan" };
  let entry;
  await page.route("**/api/**", async (route) => {
    const req = route.request();
    const path = new URL(req.url()).pathname;
    if (path === "/api/diaries")
      entry = {
        ...req.postDataJSON(),
        _id: "a".repeat(24),
        userId: user,
        createdAt: new Date(),
      };
    const data = path.endsWith("/login")
      ? { token: "test", user }
      : path.endsWith("/me") || path.endsWith("/comments")
        ? []
        : entry;
    await route.fulfill({ json: { data } });
  });
  await page.goto("http://localhost:5173");
  await page.waitForSelector("#email");
  for (const width of [1366, 375]) {
    await page.setViewportSize({ width, height: 800 });
    assert(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    );
  }
  await page.fill("#email", "test@example.com");
  await page.fill("#password", "password");
  await page.click(".primary");
  await page.click('a[href="#new"]');
  await page.locator('.moods label:has([value="sad"])').click();
  await page.fill("[name=diaryDate]", "2026-12-15");
  await page.fill("[name=title]", "Ngày mới");
  await page.fill("textarea", "Xin chào");
  await page.click("form .primary");
  await page.getByText("Xin chào").waitFor();
  assert.equal(entry.isPublic, false);
  assert.equal(entry.mood, "sad");
  assert.equal(entry.diaryDate, "2026-12-15");
  console.log("OK");
} finally {
  await browser.close();
}
