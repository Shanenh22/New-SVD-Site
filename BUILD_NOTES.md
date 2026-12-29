# January 2027 visibility release (prepared Dec 26, 2026)

**Hosting:** the live site is AWS S3 + CloudFront, not GitHub Pages. Update GitHub first, then the
company developer uploads to S3. See `deploy-config/AWS_DEPLOY_JAN_2027.md`.

What changed:
- **Review numbers** now 4.9 / 225 (Google, Dec 26, 2026). All of them, including the homepage, read from
  `data/reviews.json`. Never write "five-star reviews" next to the total count: not every review is 5 stars.
- **Saturday:** first Saturday of the month only, 9 AM to 3 PM, by appointment. Saturday is left out of the
  schema on purpose, because `openingHoursSpecification` would tell Google we open every Saturday.
- **Emergency targeting:** `emergency-dentist-*-tx.html` own "emergency dentist + city" searches. The general
  `dentist-*-tx.html` pages mention emergencies once and link to the emergency page. Keep it that way.
- **Breadcrumb schema:** six pages told Google they were "Dentist near Addison". Fixed.
- **FAQ schema** must match the visible questions and answers. Only the Smile Planner pages are exempt (script-rendered).
- **GA4:** one event per click. `phone_call` (with `call_type`), `text_click`, `appointment_click`.
  `generate_lead` fires only after a confirmed send. Mark `generate_lead` as the key event, not also
  `form_submission_success`, or English leads count twice.
- **Spanish pages:** missing accents restored on six pages; nine pages expanded; `.btn-white` and
  `.btn-outline-white` now exist (the closing buttons were invisible on six pages).
- **`--fix` and the sitemap:** in a fresh clone every file looks new, so `--fix` stamps today's date on every
  page. Restore `<lastmod>` for pages you did not change.

Confirmed by Shane on Dec 29, 2026. Use these everywhere, in both languages, including schema and the Smile Planner:
1. Invisalign, full treatment: $3,500 to $7,000.
2. In-office whitening: $400 to $800. Take-home trays stay at $200 to $400 (not reconfirmed).
3. Implant timeline: 3 to 9 months.
4. Never write "free consultation" or "consulta gratuita".
5. Emergency slots: "most business days" / "la mayoría de los días hábiles". Never "every day" or "daily".
6. Reply time: "within one business day". Never "one hour".
7. Never promise an exact cosmetic result, painless treatment, "today", or "no surprise bills".
8. New patient visit: "a cleaning if your gums are healthy". Deep cleaning is not in the membership.
9. Do not mention sedation for children.
10. Price labels say 2027. The cost guides disclose that ranges are based on 2026 market data.
11. Never write "board-certified" for sedation. Permit level still to be confirmed.
12. Doctor names carry "General Dentist" / "Dentista General" after DDS, or after the first mention on the page. Do not edit patient reviews.
13. Never write "specializes", "specialty" or "pediatric dentistry" about our own dentists. Use "focuses on".
14. Pain medicine: publish package label limits only (ibuprofen 1,200 mg, Extra Strength Tylenol 3,000 mg in 24 hours). No higher doses on public pages.
15. Header: full menu above 1100px, menu button at 1100px and below. Every "More" link must also be in the mobile drawer, in both languages.
16. Doctor photos are square. Keep the box square at 1024px and below.
17. Costs: always "written estimate", never "exact cost" or "exact quote".
18. Symptom Checker and Smile Planner: never send answers, results or urgency to Google Analytics. The cookie banner says so.
19. Text colors pass WCAG AA. Re-run an axe-core scan at 390, 988 and 1280px before each release, and keep accessibility.html accurate.
20. good-faith-estimate.html follows the CMS notice. Check it against cms.gov/nosurprises once a year.
21. No unsourced statistics, response times in hours, or "never sent to a specialist".
22. Symptom Checker links to other pages carry no campaign tags and all go to the same contact page. Links inside the embedded checker and Smile Planner need `target="_top"`.
23. Google Analytics loads only after a visitor presses Accept (`startGA` in `js/analytics.js`). Nothing is requested from Google and no event is queued before that.
24. Office hours use Dallas time (`SVD_NOW` in `js/core.js`). Saturday shows "By appt" on the first Saturday of the month only.
25. Any "same-day" promise is limited to "most business days" / "la mayoría de los días hábiles".
26. Every quote shown as a Google review must be a named review the practice can point to. Never publish an unnamed one.
27. Symptom Checker: trouble swallowing or breathing always leads with 911 or an emergency room. Throbbing, pain that disturbs sleep, or 5 out of 5 is always urgent.
28. CareCredit is never "0% APR". Say "no interest if paid in full by the end of the promotional period."
29. Oral sedation: an adult brings the patient, takes them home and stays. No driving after taking the medicine.
30. No "painless", "pressure, not pain", "permanent" (implants) or "medically supervised" claims.
31. The cookie banner must never take keyboard focus.
32. Before/after photos need a matching chart and signed release.
33. Form boxes use text of at least 16px, or iPhones zoom the page when a box is tapped.
34. Run axe in every state, not only on page load: menus, FAQ open, form errors, cookie notice, every Symptom Checker and Smile Planner step.
35. Keep keyboard focus visible (dark ring), and never leave a hidden control in the tab order.
36. Say "Google review", never "Verified". Ask all patients for reviews, not only happy ones.
37. Every image needs a license or release on file. No stock photo previews.
38. Trouble opening the mouth together with swelling or fever goes to the emergency result.

---

# SVD Site — Build Notes & Template Migration

## Current State
This is a flat-file static HTML site (about 95 pages). Global elements — nav, footer, 
mobile bar, cookie banner — are duplicated across all files. Any change to these
elements requires editing all 41 pages.

## Recommended Migration: Eleventy (11ty)

Eleventy is a zero-config static site generator that supports HTML, Liquid, 
Nunjucks, and Markdown templates. Migration path:

### Step 1 — Install
```bash
npm install -g @11ty/eleventy
```

### Step 2 — Create _includes/ partials
Extract these repeated blocks into _includes/:
- _includes/head.njk       → <head> meta, fonts, scripts
- _includes/nav.njk        → site navigation + mobile drawer
- _includes/footer.njk     → footer with columns, hours, legal
- _includes/mobile-bar.njk → bottom sticky action bar
- _includes/cookie.njk     → cookie banner + inline consent script
- _includes/schema.njk     → base Dentist JSON-LD

### Step 3 — Create _data/site.json
Single source of truth for global config:
```json
{
  "name": "Spring Valley Dental Associates",
  "phone": "(972) 852-2222",
  "address": "14228 Midway Rd, Suite 100, Dallas, TX 75244",
  "email": "info@springvalleydentistry.com",
  "ga_id": "G-KY64HPT0ER",
  "review_count": 214,
  "review_rating": 5.0,
  "hours": {
    "Monday": "10:00 AM - 7:00 PM",
    "Tuesday": "8:30 AM - 4:00 PM",
    "Wednesday": "10:00 AM - 7:00 PM",
    "Thursday": "Closed",
    "Friday": "8:00 AM - 3:00 PM"
  }
}
```

### Step 4 — Convert pages to templates
Replace duplicated head/nav/footer in each .html with include tags:
```html
{% include "head.njk" %}
{% include "nav.njk" %}
<main>
  <!-- page-specific content here -->
</main>
{% include "footer.njk" %}
{% include "cookie.njk" %}
```

### Step 5 — Build
```bash
npx eleventy
```
Output goes to _site/ — deploy that directory.

## Until Migration
Use find/replace or the DEPLOY_CHECKLIST.md to manage global changes manually.
When updating nav, footer, or mobile bar: use a text editor's Find in Files 
(VS Code: Ctrl+Shift+H) to update all 41 pages at once.

## CSS Maintenance
- Do NOT add inline styles to HTML pages — add classes to css/styles.css
- The CSS file is 2876 lines. When adding new components, append at the bottom
  under the "AUDIT FIXES 2026" section
- Before deploy, consider running PurgeCSS to remove unused rules

## Chrome sync (header nav + drawer + mobile bar + cookie banner)
Same contract as the footer: the entire "chrome" (site-nav, mobile drawer, mobile
action bar, cookie banner) lives in `templates/chrome_en.html` / `templates/chrome_es.html`.
Edit a template, run `python3 build.py --fix`. NEVER edit nav/drawer/bar/banner markup on
individual pages — the CHROME DRIFT check will fail the build if you do.
Per-page dynamic values: the language-switch target is filled from each page's hreflang
twin automatically; the active-page `aria-current` is set at runtime by js/core.js.
Coverage requires a `<main>` tag on the page — a page with site-nav but no `<main>` is
invisible to the sync (this bit us on the HIPAA pages once). The status ribbon in the
mobile bar is populated by js/page-extras.js (bilingual), currently loaded on the two
homepages only.

## Contact form backend (July 2026)
All forms POST **JSON** to the AWS API Gateway endpoint defined in
`js/site-config.js` -> `CONTACT_API_URL` (currently https://cl60q7omuj.execute-api.us-east-2.amazonaws.com/prod/contact).
The endpoint returns `{"success": true}`, which is what `js/contact-form.js` and
`js/contacto-form.js` check. The Smile Planner pages call the same endpoint from their
inline scripts, falling back to `SITE_CONFIG.CONTACT_API_URL`.

Rules:
- Change the endpoint in `js/site-config.js` ONLY, then run `python3 build.py --fix`
  to re-minify. Do not hardcode it on individual pages.
- The JS sends a combined `name` field alongside `first_name`/`last_name` so the
  Lambda's validation passes regardless of which field it checks.
- Web3Forms has been fully removed. Do not reintroduce an `access_key` field.
