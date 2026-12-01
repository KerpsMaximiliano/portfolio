# Maximiliano Kerps — Portfolio

Personal site: measurable impact, experience by company, projects, technologies, AI-assisted engineering, education and a downloadable CV. Spanish at `/`, English at `/en/`.

## Routes

| Spanish | English | Content |
| --- | --- | --- |
| `/` | `/en/` | Overview: hero, impact, career, projects, stack, AI and education, contact |
| `/experiencia/` | `/en/experience/` | Totals, impact charts and the full timeline with a sticky index that follows the position in view |
| `/experiencia/<id>/` | `/en/experience/<id>/` | Company or institution page in one two-column block (role, period, context and what I did; key figure, facts, technologies and management by category), the lone project under what I did, results, project grid when there are several, all organizations, prev/next |
| `/proyectos/` | `/en/projects/` | All projects with filters (tech, company, industry; state in the URL) |
| `/proyectos/<slug>/` | `/en/projects/<slug>/` | Project: facts, results, goal/role/contributions beside the stack by category, architecture (interactive diagram for MUVIN, Travelier and LaIA), screenshots, related, prev/next |
| `/tecnologias/` | `/en/technologies/` | One compact block per category (heading column beside the cards), cards with a one-line description and where each was applied, sticky category list; a last block for studied technologies |
| `/tecnologias/<categoria>/` | `/en/technologies/<category>/` | Category page (e.g. `/tecnologias/lenguajes/`, `/en/technologies/languages/`) |
| `/tecnologias/<categoria>/<id>/` | `/en/technologies/<category>/<id>/` | Companies, projects and related certificates; link to its category |
| `/ia/` | `/en/ai/` | AI-assisted engineering practice (tools beside the opening text) |
| `/formacion/` | `/en/education/` | Degrees and languages up top, certified courses (by topic, filter by platform, two columns on desktop) |
| `/contacto/` | `/en/contact/` | Channels and details (same components as the home Contact section), CV |

Also `/search-index.es.json` and `/search-index.en.json` (command palette index), `/llms.txt` (plain-text profile for AI assistants, with technologies by category), `/og/*.png` (social cards for home, section pages and projects; other pages use their closest parent's card), `/sitemap-index.xml`, `/robots.txt`, and designed 404 pages (`/404.html`, `/en/404.html`).

## Stack

- **Astro** (static output, zero client framework), TypeScript strictest.
- **Content as typed data** in `src/data/*.ts`, every string as `{ es, en }`. Views in `src/components/views/` are shared by both languages; `src/pages/` only holds thin wrappers.
- **Derived data** in `src/lib/derive.ts`: dates, durations, tech usage, related projects and stats are computed, never typed by hand. Stat grids always get 3 or 6 cells (`fitStats`), and a count of 1 is replaced by the item's name.
- **Technology taxonomy**: every registry entry has a `kind` (its category: language, framework, library, runtime, data, infra, integration, testing, architecture, practice, management, ai, tool) and a one-line `summary` in both languages. Each category has a label, a URL slug per language and a link label (`techKinds` in `src/data/tech.ts`). Architecture patterns (microservices, gateway, BFF, hexagonal…) and practices (accessibility, SEO, i18n…) are separate categories; `management` holds CV-backed leadership practices. MUVIN libraries come only from the repositories' `package.json`/`composer.json` manifests. A tech id may never equal a category slug (checked at build).
- **Technology tiers**: every entry also has a `tier` (from an employer-demand study of 32 job postings). **A** (featured) is listed first and emphasized (card tag "Principal"), leads the home stack columns and the hero "Ahora" card. **B** is shown after A. **C** is detail only: no card, no page, no search entry, no sitemap or OG image; it appears only on project pages, in an always-visible, secondary "Otras herramientas" list. Legacy work the owner maintains (Yii2, PHP, Drupal, Power BI) is tier B with honest wording. `paths.tech()` throws for a tier C id, so a link to a missing page fails the build. Ordering and filtering live in `src/lib/derive.ts` (`usedTech`, `listedIds`, `byWeight`).
- **Evidence, not time**: no "Desde <año>" anywhere. Cards, tech pages, OG images and the search index show where an entry was applied (`usageEvidence`: project and organization counts, or the name when there is only one; tech pages add industries).
- **Studied technologies**: `evidence: 'study'` in `tech.ts` (independent of the tier) marks what was learned through education, courses and personal projects with no professional use yet (Java, Spring, Symfony, Materialize, Lighthouse). They never appear in a project or role (the build fails), in counts, on home or on project and company pages; only in the technologies page's last section ("Estudiadas y en proyectos personales", with their certificates) and in the search index, labeled "Estudiada".
- **"Ver <categoría>" links** only when they add something: the category has at least 3 entries and the place that links to it does not already show all of them (`categoryLinkAddsValue`).
- **Contribution lists**: company "¿Qué hice?" and project "Aportes" are the only bulleted lists (`.aportes` in `global.css`): at most 5 items, each one brief line (≤ ~110 characters), neutral markers, lead phrase and figures in `**…**`. Architecture points and diagram decisions are numbered cards, not bullets.
- **Certificates per technology**: `certificatesFor(techId)` in `src/data/certificates.ts` uses an explicit, reviewed keyword list on the course title (whole words; Tailwind courses are not CSS courses). No inference.
- **Architecture diagrams**: data in `src/data/diagrams.ts` (tiers, optional side column and platform frame, legend), rendered by `ArchDiagram.astro` on the project page and on its company page; home links to the MUVIN one. From 72rem the decision of the selected component shows in a side panel; below that, a tapped component opens it in a bottom sheet (native modal `<dialog>`: focus moves in, Esc / ✕ / a tap outside close it, focus returns to the component, page scroll locked).
- **Screenshot alt text**: `src/data/screenshots.ts`, one description per file in both languages; the build fails when a project's screenshots and descriptions do not match.
- **Organizations**: every role has a `type` (`company`, `institution`, `freelance`); wording comes from it, so the institute is never called a company.
- **Rich text in data**: role bullets mark key figures with `**…**`, parsed at build time (`src/lib/rich.ts`) into `<strong>`; no raw HTML from data.
- **Images**: downloaded once from the old Cloudinary account by `npm run fetch:images` into `src/assets/projects/<slug>/` (committed) and optimized at build by `astro:assets` (AVIF + WebP, widths 320–1600). **No runtime requests to Cloudinary.**
- **Social cards**: `src/pages/og/[key].png.ts` renders a 1200×630 PNG at build time for home, the section pages and every project (other pages fall back to their closest parent's card: `ogFor` in `src/lib/og.ts`) with satori + sharp and local fonts (`src/lib/og.ts` holds the text). `SKIP_OG=1` skips them for faster local builds.
- **Color palettes**: four full-theme palettes, each with light and dark variants: Cobalto (default), Pino, Índigo and Terracota (`PALETTES` and `DEFAULT_PALETTE` in `src/config.ts`; tokens in `global.css` under `:root[data-palette='…']`). A palette is a whole theme: background, surfaces, borders, text and accent, with neutrals tinted toward its hue; only the semantic good/bad tokens and shadows are shared. Visitors choose one from the header theme control (light/dark toggle plus a palette list: native radio group, choice saved in `localStorage`, restored by the hashed head script before first paint); `DEFAULT_PALETTE` applies otherwise and on the social cards.
- **Font**: Inter Tight variable, self-hosted, Latin subset (~44 KB), preloaded. Mono labels use the system mono stack.
- **Layout**: sections size to their content with one vertical rhythm (`.section`, `.section-tight` for a block that continues the previous one), subtle dividers, the alternate background only where it groups. On desktop the first section of every page fills the screen under the header; every later section is as tall as its content. Inner pages open with a `PageHero` (section id `intro`: title, lede, meta, optional aside column). Small blocks are merged into their neighbors (AI tools and degrees sit beside the page intro) so short pages fit in one or two screens. Every multi-section page has the right-hand section rail.
- **Scrolling is never assisted**: no scroll snapping and no scripted scrolling while reading. The rail, the home scroll link and the skip link are plain anchors; "Volver arriba" is a button (footer, plus a floating one on desktop shown past 30% of the page and hidden over the footer, `scripts/top.ts`) that scrolls to the top (smoothly unless reduced motion) and moves focus to `<main>`; `scroll-padding-top` (= `--header-h`, kept exact by a ResizeObserver in `scripts/header.ts`) lands targets under the sticky header, and `scroll-behavior: smooth` applies only with `prefers-reduced-motion: no-preference`. The rail marks the section in view with IntersectionObservers only (`scripts/rail.ts`), no scroll listeners.
- **Header**: one row at every width. From 78rem: nav, search with its label and shortcut, language, sound and the theme control. 66–78rem: the same row with search and language as compact buttons. Below 66rem: brand, search and a menu button; the nav and the preferences (language, sound, theme and palette, each with a visible row label) open in a full-height sheet under the bar (`scripts/menu.ts`: disclosure with `aria-expanded`, the rest of the page `inert` and not scrollable while open, focus on the current page's link, Esc returns focus to the button, closes on navigation and when widened).
- **JS**: small modules only (header height, tooltips and the small-screen menu, theme, email, filters with accessible comboboxes, certificate filter, screenshot viewer, diagram, section rail, experience timeline). Everything works without JS.
- **Theme**: two states. A first visit follows the OS (`prefers-color-scheme`, live); a click switches to the opposite of the theme on screen and stores that explicit choice, applied before first paint on every page. The button shows (and is named by) the theme it switches to.
- **UI sounds** (opt-in, muted by default): a plain on/off header toggle (`aria-pressed`, saved in `localStorage`) at one fixed, modest gain (0.06). Without Web Audio the toggle is disabled and says why. Scripts call `uiSound(name)` from `scripts/sound.ts`, which only dispatches a `ui:sound` event; when sounds are on, `scripts/synth.ts` (Web Audio, no files, < 150 ms) is imported on first use and the `AudioContext` is created inside that click. Each action has its own short sound: toggle on, theme (up for light, down for dark), command palette open (two-note chime), screenshot viewer open/close, filter list open, diagram node click, filter apply/clear, reset all filters, email copied, back to top. None on hover, focus, scroll, typing or navigation (a page unload would cut them off).
- **Command palette**: `Ctrl+K` / `⌘K` or the header search button, which shows its label and shortcut (`Ctrl K`, `⌘ K` on Apple devices). `scripts/palette-trigger.ts` is tiny; the palette module (with its CSS) and the per-language JSON index are fetched only on first open, never on page load. Results grouped (pages, projects, companies and institutions, technologies, certificates), ↑/↓, Enter (Ctrl/⌘+Enter: new tab), Esc, focus restored, result count announced; the current page is never offered, and a failed index load is retried on the next open.
- **Project filters**: each native `<select>` is enhanced into an ARIA 1.2 select-only combobox (`scripts/combobox.ts`: arrows, Home/End, Enter, Esc, type-ahead; a search field when there are more than 10 options). The select stays the source of truth. Filters are faceted: each option shows how many projects it would leave combined with the other active filters, and options that would leave none are disabled (reachable with the arrows and announced as unavailable, but not selectable). "Limpiar filtros" is disabled while no filter is active.
- **Motion**: ease-out entrances, only transform/translate, opacity and (on small bars) clip-path; no filters, no animated shadows, no layout properties. Cross-document View Transitions run as one sequence: the old content fades out (140 ms), then the new one fades in rising 8 px (300 ms); header and footer crossfade in place in step with it (an identical header reads as still; a language switch changes its words with the page, never both languages at once). A page reached through a transition skips its own hero entrance (`html.vt-in`, set on `pagereveal` and dropped when the transition ends, the hero then marked `.entered`), so nothing sits at an invisible first frame inside the transition. Between a tech card and its tech page the icon morphs (shared element): only the icon of the page being left or entered is named, for that one transition (head script, `data-vt-icon`). Entrances on scroll (`.reveal`) are one-shot: `scripts/reveal.ts` reveals each element once it is 12% above the bottom edge (a slow scroll shows it), staggers the ones revealed together in reading order (rows top to bottom, left to right, whatever the grid) and never hides them again; content on the first screen is never hidden, and `html.rv`, which hides the waiting ones, only exists once that script runs. Before/after bars shrink only once most of their card is visible (`data-reveal="deep"`). Bars that never reach that ratio (taller than the viewport) still end final, and printing shows every bar final. At the very end of the page everything still waiting is revealed. Finished entrances drop their animation (a repaint: Chromium can otherwise keep a composited layer's invisible first frame), and a safety net finishes any entrance the browser leaves stalled (only entrance keyframes, never hover transitions). Theme and palette changes reveal in a 520 ms circle from the control (clip-path on the root snapshot; no element color transitions run under it). Project card covers never change on hover: they are the shared element of the transition to the project page. Everything is off with `prefers-reduced-motion` and content is visible without support or JS.

## Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Dev server at `localhost:4321` |
| `npm run build` | `astro check` + static build + post-build (nested 404) + CSP hashes into `dist/_headers` |
| `npm run preview` | Serves `dist/` like Cloudflare Pages: `_headers`, `_redirects`, trailing slashes, nearest `404.html` |
| `npm run validate` | HTML validation of every built page (`html-validate`) |
| `npm run check:contrast` | WCAG contrast of every palette × theme, read from `global.css` (also checks that each palette's two dark blocks match) |
| `npm run test:e2e` | Playwright: axe (WCAG 2.2 AA) on key routes in both themes and languages, every page free of console/CSP errors, redirects, behavior tests |
| `VISUAL_AUDIT=1 npx playwright test visual-audit --project=desktop` | Visual audit of every page at 4 viewports × 2 themes: overflow, overlapping controls, contrast, screenshots of key pages |
| `node scripts/lang-parity.mjs <url>` | How much key blocks move when switching es ↔ en |
| `npm run lhci` | Lighthouse CI with thresholds (performance ≥ 95, accessibility 100, best practices ≥ 95, SEO 100) |
| `npm run fetch:images` | Downloads missing project images (skips existing files) |

CI (`.github/workflows/quality.yml`) runs all of the above on every push and pull request. Locally on Windows, point Lighthouse at an installed Chromium (`$env:CHROME_PATH = 'C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe'`).

## Content

- **Source of truth** for roles, dates and bullets: `cv-2026/data/cv.json`, rewritten in plain Spanish. Dates are `start`/`end` (`YYYY-MM`); labels like "Abr. 2025 – Actualidad" are derived.
- **Copy rules**: headings, labels, chips and card one-liners carry no final period; full paragraphs do. No unneeded anglicisms in Spanish prose (iteración, not sprint).
- **Add a project**: append to `src/data/projects.ts`. For screenshots, drop WebP files into `src/assets/projects/<slug>/01.webp, 02.webp…` (first is the cover, second shows on hover). Confidential work: `confidential: true` and no images.
- **Add a technology**: add it to `src/data/tech.ts` with its `kind`, its `tier` and a one-line `summary` in both languages (optional Simple Icons slug). Unknown ids fail the build on purpose.
- **Add screenshots**: also add one alt text per file to `src/data/screenshots.ts` (the build checks the count).
- **Certificates**: replace `src/data/certificates.tsv` (columns `n, nombre, emisor, fecha, url`).
- **AI page**: `src/data/ai.ts`. **CV**: replace `public/cv/maximiliano-kerps-cv.pdf`.
- **Domain**: `https://maximilianokerps.com` (`SITE_URL` in `src/config.ts` and the `Sitemap` line in `public/robots.txt`). The `pages.dev` address and `www` redirect to it with 301s (Cloudflare Bulk Redirects).
- **Font**: `npm run font` re-subsets Inter Tight to `FONT_RANGES` (`src/lib/font.ts`); the build fails if a page uses a character outside it.
- **Icons**: `npm run icons` regenerates `favicon.ico`, `apple-touch-icon.png` and the manifest icons from the MK monogram.

## Accessibility and quality

WCAG 2.2 AA: skip link, landmarks, one `h1` per page, `aria-current` in the nav, the section rail, the experience index and the organizations list, header controls named by their action with a visible tooltip (Esc hides it), semantic red/green before→after with words and icons (never color alone), visible focus, 24 px minimum targets, accessible names that contain the visible label, keyboard-operable viewer (`←`/`→`/`Esc`, focus returns, page scroll locked) and diagram, external links announced as opening a new tab, `prefers-reduced-motion`, light/dark theme (OS by default) with AA contrast in both, explicit image dimensions, `hreflang`, canonical URLs, sitemap with `lastmod`, JSON-LD (`WebSite`, `ProfilePage` + `Person`, `BreadcrumbList` on every inner page, `CreativeWork` per project), per-page link-preview images, web app manifest, print stylesheet.

## Security

- **CSP** in `dist/_headers`: `default-src 'self'`, scripts only from the site plus the exact SHA-256 of each inline script (generated by `scripts/security-headers.mjs`), `object-src 'none'`, `frame-ancestors 'none'`, `form-action 'none'`, `base-uri 'self'`. Styles allow `'unsafe-inline'` (CSS variables in style attributes); CSS cannot execute code.
- **Other headers**: HSTS, `nosniff`, `X-Frame-Options: DENY`, strict referrer, Permissions-Policy with every powerful feature off, COOP/CORP `same-origin`, immutable cache for hashed assets.
- **No third-party requests** by default, no forms, no cookies. External links use `noopener noreferrer`.
- **Email** never appears in the HTML: it is assembled in the browser. No phone number on the site.
- **Crawlers**: search engines and AI crawlers are allowed; `/llms.txt` gives them an accurate summary.
- **Redirects** (`public/_redirects`): the old SaiLO company URL and the old CV URLs point to the current ones. Technology URLs were never public before the current structure, so they need no redirects. Which technologies have a page is one rule (`hasPage` in `src/lib/derive.ts`): listed entries in use, studied entries and AI tools with recorded use; linking to any other fails the build.

### Cloudflare dashboard checklist

- [ ] **Security → Bots**: enable *Bot Fight Mode*.
- [ ] **SSL/TLS → Edge Certificates**: *Always Use HTTPS* on; HSTS is already sent by `_headers`.
- [ ] **Custom domain**: add `maximilianokerps.com` and `www.maximilianokerps.com` to the Pages project; Bulk Redirect `maximilianokerps.pages.dev` and `www.maximilianokerps.com` → `https://maximilianokerps.com` (301, preserve path and query, subpath matching, include subdomains); enable **DNSSEC**.
- [ ] **After the deploy**: LinkedIn Post Inspector on `/`, `/en/`, `/proyectos/`, `/proyectos/muvin/`, `/contacto/`; submit `sitemap-index.xml` to Google Search Console and Bing Webmaster Tools.
- [ ] **Web Analytics** (optional, cookieless, no banner): paste the token in `ANALYTICS` in `src/config.ts` and set `enabled: true`. The CSP is widened automatically for its two origins.
- [ ] **Old Cloudinary account**: the site no longer uses it. If you keep it, enable *Strict transformations*.

## Deploy (Cloudflare Pages)

- Build command: `npm run build`
- Output directory: `dist` (`OUT_DIR` builds, serves and tests another directory, e.g. `OUT_DIR=dist-next`, without touching a `dist/` being served)
- Node version: 22.18 or later (`NODE_VERSION`).
