import assert from "node:assert/strict";
import { chromium } from "playwright-core";

const url = process.argv[2];
const browser = await chromium.launch({
  executablePath: process.env.CHROME_PATH,
  args: ["--no-sandbox", "--disable-dev-shm-usage"],
});

try {
  const page = await browser.newPage();
  await page.goto(url, { waitUntil: "domcontentloaded" });
  await page.getByText("Showing 3 properties matching your filters.", { exact: true }).waitFor();

  const skipLink = page.getByRole("link", { name: "Skip to listings" });
  await page.keyboard.press("Tab");
  assert.equal(await skipLink.evaluate((element) => element === document.activeElement), true);

  const listing = page.getByRole("link", { name: "Mid-Century Modern Villa" });
  await listing.focus();
  await page.keyboard.press("Enter");

  const dialog = page.getByRole("dialog", { name: "Mid-Century Modern Villa" });
  const close = dialog.getByRole("button", { name: "Close details" });
  await close.waitFor();
  assert.equal(await close.evaluate((element) => element === document.activeElement), true);
  for (const key of ["Tab", "Shift+Tab"]) {
    await page.keyboard.press(key);
    assert.equal(await close.evaluate((element) => element === document.activeElement), true);
  }

  await page.keyboard.press("Escape");
  await dialog.waitFor({ state: "hidden" });
  await page.waitForFunction(() => document.activeElement?.textContent?.trim() === "Mid-Century Modern Villa");

  const favorite = page.getByRole("button", { name: "Save property: Mid-Century Modern Villa" });
  await favorite.focus();
  await page.keyboard.press("Space");
  assert.equal(await favorite.getAttribute("aria-pressed"), "true");
  await page.waitForFunction(() => (localStorage.getItem("real-estate-platform.favorites") ?? "").includes("prop-101"));
  await page.reload();
  assert.equal(await favorite.getAttribute("aria-pressed"), "true");

  await page.getByLabel("Property type").selectOption("condo");
  await page.getByText("Showing 1 property matching your filters.", { exact: true }).waitFor();
  assert.equal(new URL(page.url()).searchParams.get("propertyType"), "condo");
  await page.getByRole("link", { name: "Downtown High-Rise Loft" }).waitFor();

  console.log("Browser checks passed: skip link, dialog focus and Escape, focus return, saved favorites, and condo filter.");
} finally {
  await browser.close();
}
