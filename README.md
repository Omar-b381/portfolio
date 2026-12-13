# omarbuilds.tech — Omar Badr, AI Automation

Personal portfolio and lead-generation site for Omar Badr (AI automation, data
analysis, Power BI), live at **https://omarbuilds.tech/**. Arabic-first (RTL)
with a full English version. Design: "Strata" dark-glass identity (near-black
navy, translucent teal glass layers, orange CTA), proof-led copy, no prices —
the single conversion goal is a discovery call (Calendly) or a WhatsApp message.

## Structure

- `index.html` — Arabic homepage. Copy is baked into the HTML (full page
  without JavaScript); the language button links to `/en/`.
- `en/index.html` — English homepage (same design, English copy baked in).
  The two homepages cross-link with `hreflang` ar/en/x-default.
- `ar/`, `en/` — 62 generated static pages: projects (flagship + filterable
  portfolio listing and case studies), services, and blog, each with canonical,
  hreflang alternates, OG/Twitter tags, and JSON-LD.
- `seo/generate_pages.py` — the generator for all 62 subpages plus
  `sitemap.xml` (64 URLs). Content data lives in `seo/site-data.json` and in
  the generator itself (flagship projects, listing data, UI strings).
  **Edit the generator, then re-run it — never hand-edit generated pages.**
- `assets/` — self-hosted WOFF2 fonts (Cairo, Rubik), OG image, favicon,
  workflow diagram images used on case-study pages.
- `404.html` — real 404 (no soft-404 blanket redirect); legacy paths
  (`/about`, `/projects`, `/contact`, …) redirect to the matching section.
- `CNAME`, `robots.txt`, `sitemap.xml` — domain + SEO plumbing. The Google
  Search Console verification meta tag lives in the homepage head; do not
  remove it.

## Develop / deploy

```bash
python3 seo/generate_pages.py   # regenerate subpages + sitemap after content/template edits
git add -A && git commit -m "..." && git push   # GitHub Pages deploys main automatically
```

There is no build step for the homepages — they are hand-maintained HTML.
When homepage copy changes, update both `index.html` and `en/index.html`
(the in-page `T` dictionary mirrors the baked copy).

## Analytics

A GA4 loader snippet is present on the homepage and in the generator template
but **inactive**: set `GA_ID` to the GA4 Measurement ID (`G-XXXXXXXXXX`) in
`index.html`, `en/index.html`, and `seo/generate_pages.py` (then regenerate)
to activate. Click events already wired via `data-track`:
`book_call_click`, `whatsapp_click`, `email_click`.
