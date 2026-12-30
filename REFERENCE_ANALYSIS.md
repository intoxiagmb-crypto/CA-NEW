# Reference analysis

Reference: https://vvkglobal.com/ — inspected on 30 December 2026.

All 21 accessible public pages were inspected in Chrome at **1440, 1366, 768 and 390 pixels**, with a 1000-pixel viewport height. Full-page captures are retained in `reference/screenshots/`. Page headings, controls, image sources, links, page heights and responsive measurements are recorded in `reference/inventory.json`.

## Site structure

The reference comprises the homepage, about page, team listing, insights listing, contact and consultation pages, a services overview, six service detail pages, three partner profiles, three articles, privacy policy and terms. Cookie information is an anchor on the privacy policy, not a separate reference page.

The homepage section order is: sticky header; hero with enquiry selector and three expandable image panels; scroll divider; firm introduction; expertise filters and six service cards with a connected-perspective feature; navy approach section; founding partners; industry strip; four-step process; three insight cards; consultation CTA; full footer.

About includes the firm introduction, overview, mission, vision, four values, all partners, process and CTA. Team cards expand biographies and link to separate profiles. Services have their own titles, imagery, coverage details, benefits and FAQs; related services follow the process/FAQ sections. Articles retain the original text, category, date, reading time, editorial note and related articles. Contact and consultation share the original two-office layout and differ in heading/form purpose.

## Design measurements

| Property | Observed value |
| --- | --- |
| Navy | `#082653` |
| Orange accent | `#ff6b00` |
| Orange emphasis text | `#b74600` |
| Body text | `#202b3d` |
| Muted text | `#465365` |
| Soft blue | `#eef3fb` |
| Borders | `#dfe5ee` |
| Background | White |
| Headings | Georgia, Times New Roman, serif; normal weight with italic orange emphasis |
| Body | Avenir Next, Segoe UI, Arial, sans-serif |
| Main horizontal inset | 4.6% desktop; responsive adjustments match the original |
| Desktop header | 112px, sticky, translucent white backdrop |
| Hero | Copy at left; 1:3:1 expandable photographic panels at right |
| Mobile navigation | Full-height panel under the header; nested service links |
| Footer | Dark navy, orange top rule, brand/explore/services/contact columns |

The original stylesheet includes component refinements and responsive overrides. Their cascade order has been preserved in plain CSS. Framework utilities and application hydration are not part of the delivered site.

## Interaction observations and implementation

The initial Grow panel is expanded; activating another panel changes its width, title orientation, descriptive line and service link. Services use Build/Comply/Manage filters. Insights combine category filtering with text search. Partner biographies expand inline, with profile pages available separately. FAQs use native details/summary controls. Contact details include the original Noida and Gurugram map links, phone, email and WhatsApp destinations.

The delivered version preserves these interactions using vanilla JavaScript and provides a requested cookie notice plus a dedicated information page. Native link navigation loads independent HTML documents. Forms use a transparent local email/WhatsApp handoff instead of attempting to reuse the reference’s backend.

## Deliberate differences

- A cookie preference notice and standalone cookie-information page were explicitly requested; the reference has no marketing-cookie banner.
- Contact/consultation explanatory text and privacy handling text accurately describe the static implementation.
- Local paths use `.html` files; canonical and sitemap origins are configurable for deployment.
- Form validation, keyboard handling, preference reset and reduced-motion support use native browser APIs.
- No original analytics, CMS, server actions, React runtime or Tailwind dependencies are carried over.

All original authorized images, public page content and page-specific design have otherwise been retained. See `TESTING.md` for the measured comparison results and limitations.
