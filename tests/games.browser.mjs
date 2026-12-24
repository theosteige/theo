// With a local server: PLAYWRIGHT_MODULE=/path/to/playwright/index.mjs node tests/games.browser.mjs
import assert from "node:assert/strict";
const { chromium } = await import(
  process.env.PLAYWRIGHT_MODULE || "playwright"
);
const base = "http://127.0.0.1:4321";
const browser = await chromium.launch({ channel: "chrome", headless: true });

async function open(path) {
  const page = await browser.newPage();
  await page.route(
    (url) => url.origin !== base,
    (route) => route.abort(),
  );
  await page.clock.install();
  await page.goto(`${base}${path}`);
  return page;
}
const focusedText = (page) =>
  page.evaluate(() => document.activeElement.innerText.trim());

const checks = {
  async "mental math: the problem is announced and the countdown is not"() {
    const page = await open("/mental-math/");
    await page.locator("#start-game").press("Enter");
    const equation = await page.locator("#equation").innerText();
    assert.equal(
      await page.evaluate(() => {
        const id = document.activeElement.getAttribute("aria-describedby");
        return document.getElementById(id)?.innerText;
      }),
      equation,
    );
    assert.equal(
      await page.locator("#equation").getAttribute("aria-live"),
      "polite",
    );
    for (const id of ["#time-left", "#current-score"])
      assert.equal(await page.locator(id).getAttribute("aria-live"), "off");
  },

  async "mental math: focus follows the visible view"() {
    const page = await open("/mental-math/");
    await page.locator("#duration").selectOption("30");
    await page.locator("#start-game").press("Enter");
    await page.clock.runFor(31_000);
    assert.equal(await focusedText(page), "Score: 0");
    await page.locator("#finished-game [data-show-history]").press("Enter");
    assert.equal(await focusedText(page), "Game History");
    await page.locator("#history [data-show-settings]").press("Enter");
    assert.equal(await focusedText(page), "Arithmetic Game");
  },

  async "mental math: Back to an abandoned game shows the settings"() {
    for (const duration of ["120", "practice"]) {
      const page = await open("/mental-math/");
      await page.locator("#duration").selectOption(duration);
      await page.locator("#start-game").click();
      // The browser keeps the page as it was left and shows it again on Back.
      await page.evaluate(() => {
        for (const type of ["pagehide", "pageshow"])
          dispatchEvent(new PageTransitionEvent(type, { persisted: true }));
      });
      assert.ok(await page.locator("#start-game").isVisible(), duration);
    }
  },

  async "card memory: every card is readable and focus follows the game"() {
    const page = await open("/card-memory/");
    await page.locator("#start-game").press("Enter");
    const card = page.locator("#card");
    assert.match(await focusedText(page), /^(?:[2-9]|10|[AJQK]) of \w+, 0 dots$/);
    const seen = new Set();
    for (let mistakes = 0; mistakes < 3; mistakes += 1) {
      const text = await card.innerText();
      assert.match(text, /^\S+ of (?:spades|hearts|diamonds|clubs), 0 dots$/);
      await page.locator(seen.has(text) ? "#answer-new" : "#answer-seen").press("Enter");
      seen.add(text);
    }
    assert.equal(await focusedText(page), "Game over");
    await page.locator("#play-again").press("Enter");
    assert.equal(await focusedText(page), "Card Memory");
  },
};

let failed = false;
try {
  for (const [name, check] of Object.entries(checks)) {
    try {
      await check();
      console.log(`PASS: ${name}`);
    } catch (error) {
      failed = true;
      console.log(`FAIL: ${name}\n${error.message}`);
    }
  }
} finally {
  await browser.close();
}
process.exitCode = failed ? 1 : 0;
