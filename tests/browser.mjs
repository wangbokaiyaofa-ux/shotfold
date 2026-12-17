import { chromium } from "playwright";
import assert from "node:assert/strict";
import fs from "node:fs";
import { createHash } from "node:crypto";
const hash = (s) =>
  createHash("sha256").update(JSON.stringify(s)).digest("hex").slice(0, 16);
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH,
});
fs.mkdirSync("qa", { recursive: true });
try {
  for (const [width, height] of [
    [1440, 900],
    [390, 844],
    [320, 690],
    [1024, 768],
  ]) {
    const ctx = await browser.newContext({
      viewport: { width, height },
      isMobile: width < 600,
      hasTouch: width < 600,
      offline: true,
    });
    const page = await ctx.newPage();
    const issues = [];
    page.setDefaultTimeout(4500);
    page.on("pageerror", (e) => {
      issues.push(e.message);
      console.error(e.message);
    });
    page.on("console", (e) => {
      if (e.type() === "error") {
        issues.push(e.text());
        console.error(e.text());
      }
    });
    page.on("request", (r) => {
      if (/^https?:/.test(r.url())) issues.push("external request");
    });
    await page.goto(new URL("../dist/index.html", import.meta.url).href);
    const button = (name) =>
      page.getByRole("button", { name, exact: typeof name === "string" });
    const click = async (name) =>
      width < 600 ? button(name).tap() : button(name).click();
    const expect = async (text) =>
      page.getByText(text, { exact: false }).first().waitFor();
    const snap = async (name) => {
      await page.screenshot({
        path: "qa/" + width + "-" + name + ".png",
        fullPage: true,
      });
      assert.ok(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
        "viewport overflow " + name,
      );
    };
    const save = async (name) => {
      let [file] = await Promise.all([
        page.waitForEvent("download"),
        click(name),
      ]);
      return fs.readFileSync(await file.path(), "utf8");
    };
    async function getBrief() {
      await click("Export brief");
      const raw = await save("Download .txt");
      const data = JSON.parse(await save("JSON"));
      assert.doesNotMatch(
        raw + JSON.stringify(data),
        /twice|faster|2×|dries|call it/i,
      );
      assert.equal(raw, await page.locator(".print").textContent());
      await click("Close");
      return data;
    }
    await expect("Show the compact roll");
    await snap("start");
    await click(/Weave detail/);
    await click("Add note");
    await page.locator("dialog textarea").fill("Respect the cream stripes.");
    await click("Save note");
    const before = await getBrief();
    assert.equal(before.shots[1].note, "Respect the cream stripes.");
    await click("Hang to save space");
    await expect("Apply to main image");
    await click("Before");
    assert.match(
      await page.locator(".frame .photo").getAttribute("aria-label"),
      /Rolled/,
    );
    await click("After");
    await snap("review");
    await click("Cancel edit");
    const mixed = "show the sewn loop and call it 2× faster.";
    const input = page.locator("#benefit");
    await input.fill(mixed);
    await input.press("Enter");
    await expect("Claim excluded");
    await snap("mixed");
    assert.deepEqual(await getBrief(), before);
    await click("Apply framing only");
    await expect("Keep the counter clear");
    await page.reload();
    await expect("Keep the counter clear");
    assert.doesNotMatch(await input.inputValue(), /×|faster/i);
    for (const label of await page
      .getByRole("img")
      .evaluateAll((els) => els.map((el) => el.getAttribute("aria-label"))))
      assert.doesNotMatch(label, /×|faster/i);
    const after = await getBrief();
    assert.deepEqual(after.shots.slice(1), before.shots.slice(1));
    assert.deepEqual(after.locks, before.locks);
    assert.notDeepEqual(after.shots[0], before.shots[0]);
    assert.match(after.shots[0].direction, /peg/);
    await input.fill("Dries twice as fast");
    await click("Review edit");
    await expect("Hold this claim");
    await snap("proof");
    assert.match(await save("Save checklist"), /humidity/);
    assert.deepEqual(await getBrief(), after);
    await click("Keep current brief");
    await click("Version history");
    await page.getByRole("button", { name: "Restore" }).last().click();
    await expect("Show the compact roll");
    await click("Hang to save space");
    await click("Apply to main image");
    await expect("Keep the counter clear");
    await click("View OpenUI Lang");
    await expect("root = Studio");
    await click("Close");
    assert.deepEqual(issues, []);
    console.log(
      width + "×" + height,
      "PASS, offline, zero errors. Before → mixed edit after",
      after.shots
        .map((s, i) => s.id + " " + hash(before.shots[i]) + " → " + hash(s))
        .join(" | "),
    );
    await ctx.close();
  }
} finally {
  await browser.close();
}
