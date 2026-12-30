# Testing report

Final verification: **30 December 2026**. Runtime: local static server, Chrome **159.0.8154.113** on macOS, automated with Playwright **1.66.1**.

## Functional result: passed

- **22 HTML pages** opened successfully.
- **132 viewport checks** passed: every page at **1440, 1366, 1024, 768, 390 and 320px**.
- **34 unique internal link destinations**, including service enquiry query strings, returned HTTP 200. Fragment targets were checked where present.
- Every page has a title, meta description, canonical URL, one H1, unique IDs and valid ARIA-controlled targets.
- Every image loaded successfully. No missing image paths, failed HTTP responses or browser console errors remained in the final run.
- No horizontal document overflow at any tested width.
- All executable page scripts are the five local vanilla-JavaScript files. No framework runtime, CDN script or original website backend is loaded.

Machine-readable evidence: `screenshots/functional-test-results.json`.

## Interaction checks: 13 passed

1. Internal navigation and fragment destinations.
2. Desktop services dropdown, keyboard opening and Escape handling.
3. Mobile navigation, nested services, closing, focus restoration and page navigation.
4. Hero panel activation and service-selector navigation.
5. Build/Comply/Manage filters and restoration of all six services.
6. FAQ expansion/collapse on every service page.
7. Expansion/collapse of all three partner biographies.
8. Combined insight categories and case-insensitive search, no-results state and reset.
9. Contact form: required fields, malformed email, invalid phone, consent and valid handoff.
10. Consultation form: the same validation and handoff checks.
11. Service enquiry CTA correctly preselects the corresponding service.
12. Back-to-top button returns to the top.
13. Cookie preference is saved across reload, can be reset, and works on mobile.

Valid form submission was checked for **zero POST requests**, explicit “has not been sent” messaging, correct `mailto:`/WhatsApp URLs, and removal of stale handoff links after editing. No message was actually sent to the firm during testing.

## Visual comparison

The reference was captured on all **21 accessible public pages × 4 widths = 84 full-page images**. The completed site has **22 pages × 4 widths = 88 full-page images**, including the additional cookie-information page.

Each comparison used the same browser, operating system and viewport dimensions. Images were loaded and decoded, reduced motion was enabled, and the added cookie notice was acknowledged. Pixel comparison uses `pixelmatch` with a per-pixel color threshold of **0.15**; figures are the percentage of differing pixels, not a claim that every possible interaction state is identical.

| Measurement | Result |
| --- | --- |
| Compared page/width pairs | 84 |
| Median differing-pixel percentage | **0.0043%** |
| Homepage difference across the four widths | **0.0050%–0.0116%** |
| Highest difference outside the updated privacy page | **0.0799%** |
| Matching full-page heights | **83 of 84** |
| Layout overflow | None at tested widths |

The remaining height difference is intentional: the privacy page at 390px is 60px shorter because the enquiry/cookie text describes this static edition. That comparison differs by 6.1642%; the privacy page’s other widths differ by 0.3506%–0.6124%. Contact and consultation have slightly different explanatory text, with their original page heights preserved at all four comparison widths.

The dedicated cookie-information page and first-visit cookie notice have no corresponding standalone reference screenshot. They follow the site’s palette and typography. The notice is functionally tested separately, and the completed page is included in the screenshot gallery.

Machine-readable measurements: `screenshots/visual-comparison.json`. Original captures: `reference/screenshots/`. Completed captures: `screenshots/`. Privacy-page diff images are retained alongside them. Open `screenshots/index.html` on the local server to browse every page at every requested width.

Desktop page overviews and the complete mobile homepage were visually reviewed in addition to automated comparison. This included image crops, partner portraits, header, hero line breaks, service grids, process columns, insights, CTA and footer.

## Limits and deliberate behavior

- Checked with Chrome on macOS; native Safari/Firefox and physical mobile devices were not separately tested. Responsive checks use actual browser viewport sizes.
- Pixel measurements depend on the installed fonts and browser rendering. The font stacks match the original, including its system-font fallbacks.
- Email, WhatsApp and Maps link destinations are preserved. Their external service delivery is outside this static project and was not exercised by sending messages.
- Forms prepare a visitor-controlled email or WhatsApp message; no server-side delivery or appointment booking is configured.
- No CMS, private page or inaccessible account area was included. All 21 publicly linked pages discovered during inspection are represented.
- Production canonical/social/sitemap origins must be set using `tools/configure_seo.py` before deployment.

## Reproduce

Run the server with `python3 tools/serve.py`. Install optional test dependencies with `npm install` and the Playwright browser with `npx playwright install chromium`. Then run `npm test` and `npm run test:visual`. The visual tool compares against the saved original captures and does not contact the reference site.
