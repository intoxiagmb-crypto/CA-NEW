/* Run against a local server: npm test. No production dependency is needed. */
const { chromium } = require("playwright");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

(async () => {
  const root = path.resolve(__dirname, "..");
  const base = process.env.TEST_URL || "http://127.0.0.1:8000";
  const chrome = process.env.CHROME_PATH;
  const browser = await chromium.launch({
    headless: true,
    ...(chrome ? { executablePath: chrome } : {}),
  });
  const context = await browser.newContext({ reducedMotion: "reduce" });
  await context.addInitScript(() =>
    localStorage.setItem("vvk-cookie-choice", "essential"),
  );
  const page = await context.newPage();
  const errors = [];
  const failures = [];
  const checks = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(message.text());
  });
  page.on("response", (response) => {
    if (response.status() >= 400)
      failures.push(`${response.status()} ${response.url()}`);
  });
  const routes = JSON.parse(
    fs.readFileSync(path.join(root, "reference/routes.json"), "utf8"),
  );
  const internalLinks = new Set();
  const pageResults = [];
  let current = "initialization";

  async function check(name, work) {
    current = name;
    await work();
    checks.push(name);
    console.log("PASS", name);
  }
  async function go(file) {
    const response = await page.goto(`${base}/${file}`, {
      waitUntil: "networkidle",
    });
    assert.equal(response.status(), 200, file);
  }
  try {
    for (const file of Object.values(routes)) {
      current = `page audit: ${file}`;
      await go(file);
      await page.evaluate(async () => {
        await Promise.all(
          [...document.images].map(async (image) => {
            image.loading = "eager";
            try {
              await image.decode();
            } catch {
              /* Captured by image check below. */
            }
          }),
        );
      });
      const documentAudit = await page.evaluate(() => ({
        title: document.title,
        description: document.querySelector('meta[name="description"]')
          ?.content,
        canonical: document.querySelector('link[rel="canonical"]')?.href,
        headings: document.querySelectorAll("h1").length,
        images: [...document.images]
          .filter((image) => !image.complete || !image.naturalWidth)
          .map((image) => image.src),
        links: [...document.querySelectorAll('a[href^="/"]')].map((a) =>
          a.getAttribute("href"),
        ),
        missingTargets: [...document.querySelectorAll("[aria-controls]")]
          .filter(
            (e) => !document.getElementById(e.getAttribute("aria-controls")),
          )
          .map((e) => e.outerHTML),
        runtime: [...document.scripts].filter((s) => s.src).map((s) => s.src),
        ids: [...document.querySelectorAll("[id]")].map((e) => e.id),
      }));
      assert(
        documentAudit.title &&
          documentAudit.description &&
          documentAudit.canonical,
        "SEO metadata",
      );
      assert.equal(documentAudit.headings, 1, "Exactly one H1");
      assert.deepEqual(documentAudit.images, [], "All images load");
      assert.deepEqual(documentAudit.missingTargets, [], "ARIA targets exist");
      assert.equal(
        new Set(documentAudit.ids).size,
        documentAudit.ids.length,
        "Unique IDs",
      );
      assert(
        documentAudit.runtime.every((url) => url.startsWith(base + "/js/")),
        "Only local vanilla JS",
      );
      documentAudit.links.forEach((href) => internalLinks.add(href));
      const widths = [];
      for (const width of [1440, 1366, 1024, 768, 390, 320]) {
        await page.setViewportSize({ width, height: 1000 });
        const layout = await page.evaluate(() => ({
          width: innerWidth,
          scrollWidth: document.documentElement.scrollWidth,
        }));
        assert(
          layout.scrollWidth <= width,
          `${file}: overflow at ${width}: ${layout.scrollWidth}`,
        );
        widths.push(width);
      }
      pageResults.push({
        file,
        widths,
        images: "pass",
        metadata: "pass",
        console: "pass",
      });
      console.log("PAGE", file, "6 widths, images, SEO, ARIA passed");
    }
    await check(
      "Every internal link resolves, including fragment targets",
      async () => {
        for (const href of internalLinks) {
          const url = new URL(href, base);
          const response = await context.request.get(url.href.split("#")[0]);
          assert.equal(response.status(), 200, href);
          if (url.hash) {
            const html = await response.text();
            assert(
              html.includes(`id="${decodeURIComponent(url.hash.slice(1))}"`),
              href,
            );
          }
        }
      },
    );
    await check(
      "Desktop services dropdown, keyboard opening and Escape",
      async () => {
        await page.setViewportSize({ width: 1440, height: 1000 });
        await go("index.html");
        await page.locator(".nav-services > button").focus();
        await page.keyboard.press("ArrowDown");
        assert(await page.locator("#service-menu").isVisible());
        assert.equal(await page.locator("#service-menu a").count(), 7);
        await page.keyboard.press("Escape");
        assert(await page.locator("#service-menu").isHidden());
      },
    );
    await check(
      "Mobile menu, nested services, Escape and focus restoration",
      async () => {
        await page.setViewportSize({ width: 390, height: 844 });
        await go("index.html");
        await page.locator(".menu-toggle").click();
        assert(await page.locator("#main-nav").isVisible());
        await page.locator(".nav-services > button").click();
        assert(await page.locator("#service-menu").isVisible());
        await page.keyboard.press("Escape");
        assert(await page.locator("#service-menu").isHidden());
        await page.keyboard.press("Escape");
        assert(await page.locator("#main-nav").isHidden());
        assert.equal(
          await page
            .locator(".menu-toggle")
            .evaluate((e) => e === document.activeElement),
          true,
        );
        await page.locator(".menu-toggle").click();
        await page
          .locator("#main-nav > a")
          .filter({ hasText: "About Us" })
          .click();
        assert(page.url().endsWith("/about.html"));
      },
    );
    await check(
      "Hero panels and service selector navigate correctly",
      async () => {
        await page.setViewportSize({ width: 1440, height: 1000 });
        await go("index.html");
        await page.locator(".panel-activate").first().click();
        assert.equal(
          await page.locator(".hero-panel.expanded .panel-label").textContent(),
          "Build.",
        );
        assert(
          await page
            .locator(".hero-panel.expanded .panel-bottom a")
            .isVisible(),
        );
        await page.locator("#service-finder").selectOption("taxation");
        await page.locator(".service-finder button").click();
        assert(page.url().endsWith("/services/taxation.html"));
      },
    );
    await check("Expertise categories filter all six services", async () => {
      await go("services/index.html");
      for (const category of ["Build", "Comply", "Manage"]) {
        await page
          .locator(".expertise-filters button")
          .filter({ hasText: category })
          .click();
        assert.equal(await page.locator(".expertise-card:visible").count(), 2);
      }
      await page.locator(".expertise-filters button").first().click();
      assert.equal(await page.locator(".expertise-card:visible").count(), 6);
    });
    await check(
      "All six service FAQ sections expand and collapse",
      async () => {
        for (const file of Object.values(routes).filter(
          (f) => f.startsWith("services/") && !f.endsWith("index.html"),
        )) {
          await go(file);
          const summary = page.locator("details summary").first();
          await summary.click();
          assert.equal(
            await page.locator("details").first().getAttribute("open"),
            "",
          );
          await summary.click();
          assert.equal(
            await page.locator("details").first().getAttribute("open"),
            null,
          );
        }
      },
    );
    await check(
      "All three partner biographies expand and collapse",
      async () => {
        await go("team.html");
        for (const button of await page
          .locator('button[aria-controls^="bio-"]')
          .all()) {
          const id = await button.getAttribute("aria-controls");
          await button.click();
          assert(await page.locator("#" + id).isVisible());
          assert((await page.locator("#" + id).textContent()).length > 100);
          await button.click();
          assert(await page.locator("#" + id).isHidden());
        }
      },
    );
    await check(
      "Insight categories, combined search, empty state and reset",
      async () => {
        await go("insights/index.html");
        await page
          .locator(".filter-tabs button")
          .filter({ hasText: "Business" })
          .click();
        assert.equal(await page.locator(".insight-card:visible").count(), 1);
        await page.locator(".search input").fill("audit");
        assert.equal(await page.locator(".insight-card:visible").count(), 0);
        assert(await page.locator(".empty-state").isVisible());
        await page.locator(".empty-state button").click();
        assert.equal(await page.locator(".insight-card:visible").count(), 3);
        await page.locator(".search input").fill("MONTH-END");
        assert.equal(await page.locator(".insight-card:visible").count(), 1);
      },
    );
    for (const file of ["contact.html", "consultation.html"]) {
      await check(
        `${file}: required fields, invalid email/phone, consent and honest handoff`,
        async () => {
          await go(file);
          const form = page.locator(".enquiry-form");
          await form.locator("button").click();
          assert.equal(await form.locator('[aria-invalid="true"]').count(), 6);
          await form.locator('[name="name"]').fill("Example Visitor");
          await form.locator('[name="email"]').fill("not-an-email");
          await form.locator('[name="phone"]').fill("+++++++");
          await form
            .locator('[name="service"]')
            .selectOption({ label: "Virtual CFO Services" });
          await form
            .locator('[name="message"]')
            .fill("I would like to discuss financial reporting.");
          await form.locator('[name="consent"]').check();
          await form.locator("button").click();
          assert.equal(await form.locator('[aria-invalid="true"]').count(), 2);
          await form.locator('[name="email"]').fill("visitor@example.com");
          await form.locator('[name="phone"]').fill("+91 98765 43210");
          let sent = false;
          const watch = (request) => {
            if (request.method() === "POST") sent = true;
          };
          page.on("request", watch);
          await form.locator("button").click();
          assert(
            (await form.locator(".form-status").textContent()).includes(
              "has not been sent",
            ),
          );
          assert(
            (
              await form.locator(".form-handoff a").first().getAttribute("href")
            ).startsWith("mailto:"),
          );
          assert(
            (
              await form.locator(".form-handoff a").last().getAttribute("href")
            ).startsWith("https://wa.me/"),
          );
          assert.equal(sent, false, "No enquiry was transmitted");
          page.off("request", watch);
          await form.locator('[name="message"]').fill("Changed enquiry text");
          assert.equal(
            await form.locator(".form-handoff").count(),
            0,
            "No stale email link",
          );
        },
      );
    }
    await check(
      "Service enquiry CTA preselects the correct form option",
      async () => {
        await go("services/audit-assurance.html");
        await page.locator(".service-hero .button").click();
        assert.equal(
          await page.locator('select[name="service"]').inputValue(),
          "Audit & Assurance",
        );
      },
    );
    await check("Back-to-top button returns to the page heading", async () => {
      await go("index.html");
      await page.evaluate(() => window.scrollTo(0, 1500));
      await page.locator(".back-to-top").waitFor({ state: "visible" });
      await page.locator(".back-to-top").click();
      await page.waitForFunction(() => scrollY === 0);
    });
    await check(
      "Cookie preference persists, can be reset, and works on mobile",
      async () => {
        const clean = await browser.newContext({
          viewport: { width: 390, height: 844 },
        });
        const tab = await clean.newPage();
        await tab.goto(base + "/index.html", { waitUntil: "networkidle" });
        await tab.locator(".cookie-notice").waitFor({ state: "visible" });
        assert(await tab.locator(".cookie-notice").isVisible());
        await tab.locator('[data-cookie-choice="essential"]').click();
        await tab.reload({ waitUntil: "networkidle" });
        assert(await tab.locator(".cookie-notice").isHidden());
        await tab.goto(base + "/legal/cookie-information.html", {
          waitUntil: "networkidle",
        });
        await tab.locator("[data-reset-cookies]").click();
        assert(await tab.locator(".cookie-notice").isVisible());
        await tab.locator('[data-cookie-choice="acknowledged"]').click();
        await clean.close();
      },
    );
    assert.deepEqual(errors, [], "No browser console errors");
    assert.deepEqual(failures, [], "No failed HTTP requests");
    const result = {
      date: new Date().toISOString(),
      status: "passed",
      pages: pageResults,
      internalLinks: internalLinks.size,
      checks,
      consoleErrors: errors,
      httpFailures: failures,
    };
    fs.writeFileSync(
      path.join(root, "screenshots/functional-test-results.json"),
      JSON.stringify(result, null, 2),
    );
    console.log(
      `PASS: ${pageResults.length} pages, ${pageResults.length * 6} viewport checks, ${internalLinks.size} links, ${checks.length} interaction checks.`,
    );
  } catch (error) {
    console.error("FAILED:", current, error);
    await page.screenshot({
      path: path.join(root, "screenshots/test-failure.png"),
      fullPage: true,
    });
    fs.writeFileSync(
      path.join(root, "screenshots/functional-test-results.json"),
      JSON.stringify(
        {
          status: "failed",
          current,
          error: String(error),
          checks,
          pages: pageResults,
          errors,
          failures,
        },
        null,
        2,
      ),
    );
    process.exitCode = 1;
  } finally {
    await browser.close();
  }
})();
