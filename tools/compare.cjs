/* Compare the static replica with the captured live reference screenshots. */
const { chromium } = require("playwright");
const { PNG } = require("pngjs");
const fs = require("node:fs");
const path = require("node:path");

(async () => {
  const pixelmatch = (await import(require.resolve("pixelmatch"))).default;
  const root = path.resolve(__dirname, "..");
  const routes = JSON.parse(
    fs.readFileSync(path.join(root, "reference/routes.json")),
  );
  const browser = await chromium.launch({
    headless: true,
    ...(process.env.CHROME_PATH
      ? { executablePath: process.env.CHROME_PATH }
      : {}),
  });
  const context = await browser.newContext({ reducedMotion: "reduce" });
  await context.addInitScript(() =>
    localStorage.setItem("vvk-cookie-choice", "essential"),
  );
  const page = await context.newPage();
  const selectedRoutes = process.argv.slice(2);
  const reportPath = path.join(root, "screenshots/visual-comparison.json");
  const results =
    selectedRoutes.length && fs.existsSync(reportPath)
      ? JSON.parse(fs.readFileSync(reportPath)).results.filter(
          (result) => !selectedRoutes.includes(result.route),
        )
      : [];
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  for (const [route, file] of Object.entries(routes)) {
    if (selectedRoutes.length && !selectedRoutes.includes(route)) continue;
    const name = route === "/" ? "home" : route.slice(1).replaceAll("/", "--");
    const response = await page.goto(
      `${process.env.TEST_URL || "http://127.0.0.1:8000"}/${file}`,
      { waitUntil: "networkidle" },
    );
    if (response.status() !== 200)
      throw new Error(`${file}: HTTP ${response.status()}`);
    await page.evaluate(async () => {
      await Promise.all(
        [...document.images].map(async (image) => {
          image.loading = "eager";
          await image.decode();
        }),
      );
      await document.fonts.ready;
    });
    for (const width of [1440, 1366, 768, 390]) {
      await page.setViewportSize({ width, height: 1000 });
      await page.evaluate(() => window.scrollTo(0, 0));
      await page.waitForTimeout(100);
      const output = path.join(root, "screenshots", `${name}-${width}.png`);
      const localBuffer = await page.screenshot({
        path: output,
        fullPage: true,
      });
      const referenceFile = path.join(
        root,
        "reference/screenshots",
        `${name}-${width}.png`,
      );
      if (!fs.existsSync(referenceFile)) {
        results.push({
          route,
          file,
          width,
          reference: "No separate page on the reference site",
          screenshot: path.relative(root, output),
        });
        continue;
      }
      const reference = PNG.sync.read(fs.readFileSync(referenceFile));
      const local = PNG.sync.read(localBuffer);
      const height = Math.max(reference.height, local.height);
      const a = new PNG({ width, height, fill: true });
      const b = new PNG({ width, height, fill: true });
      a.data.fill(255);
      b.data.fill(255);
      PNG.bitblt(reference, a, 0, 0, width, reference.height, 0, 0);
      PNG.bitblt(local, b, 0, 0, width, local.height, 0, 0);
      const diff = new PNG({ width, height });
      const changed = pixelmatch(a.data, b.data, diff.data, width, height, {
        threshold: 0.15,
      });
      const percent = +((100 * changed) / (width * height)).toFixed(4);
      if (percent > 0.1)
        fs.writeFileSync(
          path.join(root, "screenshots", `diff-${name}-${width}.png`),
          PNG.sync.write(diff),
        );
      const entry = {
        route,
        file,
        width,
        referenceHeight: reference.height,
        localHeight: local.height,
        pixelDifferencePercent: percent,
      };
      results.push(entry);
      console.log(
        route,
        width,
        `height ${reference.height}/${local.height}`,
        `difference ${percent}%`,
      );
    }
    fs.writeFileSync(
      path.join(root, "screenshots/visual-comparison.json"),
      JSON.stringify(
        {
          captured: new Date().toISOString(),
          threshold: 0.15,
          browser: await browser.version(),
          errors,
          results,
        },
        null,
        2,
      ),
    );
  }
  await browser.close();
})();
