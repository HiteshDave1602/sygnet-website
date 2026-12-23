In the "What is a queue management system?" waiting-hall scene on the Queue Management (QMS) page only, keep the concept, order, text, colours and fonts exactly as they are, and fix the proportions and details of the drawing so it looks believable and professional. Drawn SVG only, no photos, no new text.

1. One consistent floor line and one consistent scale for everything. Real-world proportions: a standing person about 1.7 m, the dispenser kiosk about 1.4 m tall, the counter desk about 1 m high, the calling pad a small desktop device (roughly the size of a keyboard, about 1/4 of the desk width), the wall display about 1 m wide mounted above head height, chairs at normal seat height. Every object sits on the same floor line, with matching soft contact shadows.
2. Counter zone: a proper front-facing counter desk with a clear worktop. The staff figure stands or sits BEHIND the desk, centered with the calling pad, shown from the chest up, with a simple head, shoulders and a small collar detail, using existing brand tones. The calling pad sits on the desk, angled slightly toward the staff.
3. Waiting zone: the LED display is mounted on the wall with a small bracket, sized in proportion to the chairs. Visitors are seated properly on the chairs, with legs bent, knees forward and feet on the floor, not passing through the chair legs. Keep one empty chair. Place the "Your turn" pill and "Your token A104" pill clear of the display frame, with no overlap.
4. Fix the motion paths: the token ticket must come out of the dispenser's ticket SLOT and travel along a dotted path to the counter and land on the desk next to the pad. The pulse path must start from the "next" key of the calling pad and end at the wall display. The sound-wave arcs sit right next to the display.
5. Remove the half-cut door and window shapes at the left edge, or redraw them complete and subtle. Add a little padding so no object touches or is cropped by the panel edges. Keep the three zones evenly spaced and balanced.
6. Dimmed zones stay readable (contrast 4.5:1 for any text), and the active zone has a soft glow.

Do not change the animation order or behaviour, the controls, any text, colours, fonts or other sections. Mobile: the vertical flow stays working with the same corrected drawings, with no horizontal scroll at 360px. Copy site/ to site_before/ first and diff after, so only the QMS page changes. Do not commit or push. Give me a short report and screenshots at 1440px and 360px, one for each of the 3 active steps.# Sygnet IoT website (first draft)

Static, multi-page site for Sygnet IoT. Built by Vrattiks.

## Preview locally

```bash
node build/build.mjs     # rebuilds ./site from ./build (Node 18+, no dependencies)
node serve.mjs           # serves ./site at http://localhost:8080 with clean URLs
```

Use a different port with `PORT=3000 node serve.mjs` (bash) or `$env:PORT=3000; node serve.mjs` (PowerShell).
Open over http, not by double-clicking the HTML files: pages use root paths (`/assets/...`).

## Where things live

| Path | What |
|---|---|
| `build/data.mjs` | All content: products, industries, solutions, platform, partner tiers, contacts |
| `build/pages.mjs` | Every page's sections |
| `build/queue.mjs`, `build/queue/` | The Queue Management overview page (`/products/queue-management/`) with its own styles and the working queue demo; tier facts are read from `data.mjs` |
| `build/qms.mjs`, `build/qms/` | The three-tier page (`/products/queue-management-system/`): templates, its own styles and script, and `img/`, the demo reference pictures of other makers' equipment (Basic and Enterprise only; `python build/tools/prep_qms_reference.py`, sources in `content/qms/reference/`). **Before going live** set `QMS_REFERENCE_IMAGES` to `false` in `build/data.mjs`, or replace them with Sygnet photos |
| `build/hall.mjs`, `build/hall-scene.mjs`, `build/hall/` | The same product in a second layout (`/products/queue-management-2/`): a drawn waiting hall the page moves through, a matrix of parts, expanding tiers. An alternative to choose from: not linked, noindex, not in the sitemap. One-file copy: `node build/tools/standalone.mjs products/queue-management-2` |
| `build/layout.mjs` | Shared head (SEO tags), header with mega menus, footer |
| `build/ui.mjs` | Components and the illustrative product screens |
| `build/brand.mjs` | Brand colours and art (hexagon tile, background chevrons); copies `build/brand/` logo files to `site/img/brand/` |
| `build/brand/` | Logo SVGs and icons extracted from the brand kit PDF (`build/tools/extract_logo.py`, `make_logo_svgs.py`). Drop the designer's master SVGs here under the same names |
| `build/catalog/` | Product shots cropped from the client catalogs as WebP (`py build/tools/crop_catalog.py content/flyers`); the product cards use transparent cut-outs, `*-cut.webp` (`py build/tools/cutout_cards.py content/flyers`, run after the crop script); the School Bell & PA viewer's model and speaker cut-outs come from `py build/tools/cutout_bell.py content/flyers` (catalogue page 1, the only page where every model carries the Sygnet name); the Dairy Connect page's kiosk, mobile and tank cut-outs come from `py build/tools/cutout_dairy.py content/flyers` (catalogue pages 14 and 12) |
| `build/fonts/` | Self-hosted Jost and Geist Mono (OFL). Nulshock Bold (brand primary, used for h1/h2) goes here as `nulshock-bold.woff2` once its web licence is bought; headings fall back to Jost until then |
| `build/site.css` | Site styles on top of the taste-skill kit |
| `build/legal/` | Privacy and Terms text carried over from the old site |
| `site/` | Built output, ready to upload to any static host |
| `site/img/brand/` | Logo files and brand art, written fresh by every build |

## Deploy

Upload the contents of `site/` to any static host (Netlify, Cloudflare Pages, GitHub Pages, cPanel).
`404.html`, `sitemap.xml` and `robots.txt` are generated.
On Vercel, `vercel.json` runs the build and serves `site/` (the repo root has no `index.html`, so without it every URL is a 404).

## Still to come from the client

Designer's master logo SVGs (the site uses vector paths extracted from BrandKit (1).pdf), confirmation of the four colour values (the kit prints #293681 under every swatch),
a Nulshock web licence if the display face should appear on the site, written permission to name the hospitals from the NCS catalog, certificate copies,
model-wise specifications, product photographs to replace the catalog renders, case studies, team, founding year, social links, the street address,
confirmation of the NCS tier-to-bed-size mapping, legal review of Privacy and Terms, and a form service account (the demo form falls back to email).
