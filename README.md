# VVK & Associates — static website replica

A complete 22-page reconstruction of [vvkglobal.com](https://vvkglobal.com/), using HTML5, ordinary CSS and vanilla JavaScript. The original logo, photography, partner portraits, content, typography, layouts and responsive styling are retained with the reuse permission confirmed by the requester.

## Run locally

From this folder:

```sh
python3 tools/serve.py
```

Open **http://localhost:8000/**. There is no build step or production package dependency. Serve the folder at the web root; links start with `/`, so opening files directly with `file://` is not supported.

## Included pages

| Area | Files |
| --- | --- |
| Main pages | `index.html`, `about.html`, `team.html`, `contact.html`, `consultation.html` |
| Expertise | `services/index.html` and all six individual service pages |
| Partners | `team/vikash-kumar.html`, `team/veer-singh.html`, `team/kapil-arora.html` |
| Insights | `insights/index.html` and all three articles under `insights/articles/` |
| Legal | `legal/privacy-policy.html`, `legal/terms-of-use.html`, `legal/cookie-information.html` |

The live site has 21 accessible public pages. Its cookie link leads to the privacy page’s cookie section; this version also supplies the separate cookie-information page requested in the brief. The complete original-to-local route mapping is in `reference/routes.json`.

## Editing

- All page content is present directly in readable HTML; it is not dependent on JavaScript rendering.
- `css/style.css` contains the reference-specific design, including its ordered responsive rules. No Tailwind classes, Tailwind runtime, or framework CSS is included.
- `css/responsive.css` contains shared color tokens and the small additions for forms, privacy preferences and responsive behavior.
- `css/animations.css` implements subtle motion and honors reduced-motion preferences.
- `js/navigation.js`, `main.js`, `forms.js`, `insights.js` and `animations.js` implement their named interactions using native browser APIs.
- Navigation and footer markup are included in each page so every page works without a template server. Apply shared markup edits consistently across the HTML files.
- Assets live under `assets/`. Shared article photographs are referenced from `assets/images/` rather than duplicated.

## Forms and privacy

The contact and consultation forms validate names, email addresses, phone numbers, service selection, messages and consent. A valid form prepares **email and WhatsApp links**. It does **not** send an enquiry, store form data, call the original website’s backend or book an appointment. The visitor must explicitly open and send the prepared message. Phone, direct email, WhatsApp and map links are active.

The cookie notice stores one preference, `vvk-cookie-choice`, in local storage. Both “Essential only” and “Got it” enable the same behavior: no analytics or advertising tracking. Preferences can be reopened from the cookie-information page. Privacy text has been adjusted to describe this static edition accurately.

## Validation and screenshots

Read `TESTING.md` for the tested widths, interaction results and visual comparison details. Open `screenshots/index.html` through the local server for a gallery of every completed page. Full-page PNG captures are in `screenshots/`; original reference captures are in `reference/screenshots/`.

Optional development-only browser checks:

```sh
npm install
npx playwright install chromium
npm test
npm run test:visual
```

Keep the local server running in a separate terminal. You can set `TEST_URL` to a different local origin. To use installed Chrome instead of Playwright’s Chromium:

```sh
CHROME_PATH="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" npm test
```

Visual comparisons are sensitive to operating system, browser version and installed fonts. The baseline captures use Chrome on macOS with Avenir Next available, reduced motion, and the cookie notice acknowledged.

## Deployment metadata

Canonical, social-preview and sitemap URLs initially use `http://localhost:8000`. Before publishing at a production origin, run:

```sh
python3 tools/configure_seo.py https://your-domain.example
```

This updates canonical URLs, Open Graph URLs, JSON-LD, `sitemap.xml` and `robots.txt`. Deploy the HTML, CSS, JavaScript, assets, favicon, sitemap and robots file at that origin’s root. `reference/`, `screenshots/` and `tools/` are development/delivery material and need not be deployed.

## Reference and asset records

See `REFERENCE_ANALYSIS.md` for the observed site structure and design. See `ASSETS.md` and `reference/assets.json` for the eight original asset sources, file sizes and reuse basis. No photographs, logos or portraits were substituted. No third-party font download is necessary because the reference uses system fonts.
