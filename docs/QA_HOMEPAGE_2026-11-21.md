# YOMIKURA — QA Consolidation & Fix Pass
**Date:** 2026-11-21  
**Branch:** `development`  
**Source:** User's Vercel Preview screenshots (desktop, Sumi Dark); earlier approved Washi Light and Sumi Dark mockups.

**Scope:** All seven reported homepage issues in one coordinated code pass. The initial UI still contains fictional showcase titles/ratings and non-functional backend flows. Compilation passing does **not** replace browser visual review.

| ID | Reported issue | Implemented correction | Verification |
| --- | --- | --- | --- |
| QA-001 | Explore by Category feels crowded/too small | Separate category header, responsive 5/4/3/2-column genre grid, larger Japanese/English labels, active/all filter | CI + browser QA |
| QA-002 | Trending rank repeated in badge and screenshot-derived cover art | Crop both dark and light cover sprites to exclude baked-in numbers; keep one HTML ranking badge | Crop inspected; browser QA |
| QA-003 | Hero carousel arrows overlay art / poorly placed | Put arrows and page indicators in one distinct accessible control row under the hero copy | CI + browser QA |
| QA-004 | Continue Reading, Latest Chapters and Community unreadably tiny | Larger title/metadata/progress typography, thumbnails, row heights and panel padding | CI + browser QA |
| QA-005 | Overall scaling dense; cards too narrow/short; unused community space | Responsive card columns, taller covers, readable genre chips, two-column reading cards, more balanced community layout | CI + browser QA |
| QA-006 | Footer resembles a thin strip; tiny links and no information hierarchy | Full footer with YOMIKURA identity, Explore/Readers/Creators navigation, working routes, and distinct legal/status line | CI + browser QA |
| QA-007 | Washi/sumi paper texture and halftone barely visible | Add fine visible grain to backgrounds, panel screentones and subtle grain to footer while leaving chapter reading routes undisturbed | CI + browser QA |

## Technical Implementation

- `src/app/page.tsx`: category list with clear All selection, grouped featured navigation controls, semantic structured footer.
- `src/app/qa-readability.css`: loaded after the original home stylesheet so desktop/mobile refinements are isolated and reviewable.
- Original mockup-derived `public/art/` images remain in use; no licensed manga pages were imported.
- All links in the footer route to existing pages or homepage anchors; no fake privacy/terms links added.
- Screen breakpoints: >=1650, 1340, 1040, 760, 540, and 370px, respecting reduced motion.
- No changes to authentication backend, user data, storage, source permissions or routing infrastructure.

## Visual Review Checklist (Outstanding Until Browser Comparison)

- [ ] Sumi Dark 1920×1080: cover rank appears once; no baked-in number survives.
- [ ] Washi Light 1920×1080: no printed `#2` rank inside cover artwork.
- [ ] Desktop and tablet: enough whitespace; no overlap of title/tags/percent/timestamps.
- [ ] 390px and 320px: category and book cards reflow without horizontal scrolling.
- [ ] Carousel arrows/dots work by keyboard and do not block primary CTA.
- [ ] Category filters and Search results remain functional.
- [ ] Footer links, theme toggle and anchor targets navigate properly.
- [ ] Reduced-motion preferences suppress ornamental transitions.
- [ ] Texture is visible but non-intrusive; **reader pages remain texture-free** when implemented.
- [ ] Vercel Preview reaches READY on the tested exact commit.

## Release Rule

`development` only. No PR, merge into `main`, or Production deployment without explicit approval.


---

## Second QA Pass — QA-008 through QA-012

**Scope:** The second set of user screenshots identified design artifacts that were embedded in the picture files themselves, a doubled focus outline, repeated navigation icons, and very limited use of the official Sakuga VFX collection.

| ID | Finding | Change on `development` | Verification needed |
| --- | --- | --- | --- |
| QA-008 | Baked carousel arrows, dots, buttons and dark line in featured image | Replace full-page screenshot crop with newly generated independent, text-free hero illustrations for both themes | Desktop/mobile screenshot check |
| QA-009 | Tiny top bars, rank remnants, screenshot edges on sample art | Rebuild both cover sprites from only the illustrated interiors; replace screenshot-based atlas URLs | Inspect all 11 sample covers |
| QA-010 | Double pink search focus outline | Single parent `:focus-within` border; suppress internal native/shadow input border; use the official Sakuga input animation | Keyboard/typing/focus test |
| QA-011 | Same compass for Home and Explore | Distinct House for Home, Compass for Explore; keep common icon sizing | Header inspection |
| QA-012 | Sakuga style not actually apparent throughout UI | Vendor and load original MIT-licensed input, tabs, rating, and toast in addition to existing button/checkbox; connect native search, content format filters, demo star rating and theme action | Real browser interaction checks |

### New Assets

- `public/art/yomikura-hero-dark.webp`
- `public/art/yomikura-hero-light.webp`
- `public/art/yomikura-covers-dark.webp`
- `public/art/yomikura-covers-light.webp`

The clean hero images were generated as artwork, *not screenshots of a completed webpage*. Cover sprites use painted portions only and contain **no embedded UI controls or printed ranking badges**. One HTML ranking badge remains per card.

### Official Sakuga Components

- `public/sakuga-vfx/button.js` — primary CTA feedback (kept outside the compact header)
- `public/sakuga-vfx/checkbox.js` — authentication forms
- `public/sakuga-vfx/input.js` — search focus and typing dust
- `public/sakuga-vfx/tabs.js` — functional manga/light-novel format filters
- `public/sakuga-vfx/rating.js` — interactive **demo-only** star rating
- `public/sakuga-vfx/toast.js` — feedback when demo rating changes

These are upstream MIT-licensed components, not CSS animations masquerading as Sakuga. Original upstream notices remain under `public/sakuga-vfx/LICENSE`. We do not install the 500KB animated toggle in the compact header. Following QA-015, the header theme control uses a native keyboard-accessible button with light CSS feedback to avoid overlapping canvas effects; the hero CTA and other supported interactions still use original Sakuga components.

**Important:** Sample ratings, comments, manga, reading progress and account actions are not real backend data. The rating demo explicitly states **nothing is saved**; no success message implies a real submission.

### Pending Acceptance Checks

- [ ] Dark and light hero images have no dots, arrows, black bars, lettering or button fragments.
- [ ] Every manga card and thumbnail contains art only, with one actual rank number where intended.
- [ ] Search has one clear focus boundary, accepting typing without resetting the caret.
- [ ] Home and Explore icons differ.
- [ ] Sakuga search, category tabs, primary CTA, rating and toast respond to keyboard/pointer events; the native theme switch remains keyboard-operable.
- [ ] Filters work for All, Manga and Light Novels without fake database changes.
- [ ] No horizontal overflow or broken assets at 320px, 390px, tablet and desktop.
- [ ] CI and Vercel Preview pass on the exact final commit.

Browser screenshots and interaction testing remain mandatory before calling these changes fully visually approved.

## QA-013–QA-015 — Carousel & Header Collision Follow-up (2026-11-21)

**Status:** Source changes committed on `development`; live browser visual QA still required.

| ID | Reported regression | Targeted change | Verification |
| --- | --- | --- | --- |
| QA-013 | Start Reading / Browse Collection overlaps arrow-and-dot pagination | Moved all carousel navigation into `.ym-featured-pagination`, a separate document-flow sibling below the hero; hero now expands to fit its text and action buttons | Test desktop 1920/1366, tablet 1024, mobile 390/320; activate arrows/dots and check no overlap |
| QA-014 | Active Home underline is harsh/misaligned | Removed legacy underline pseudo-element and replaced with subdued active pill, preserving keyboard focus | Check Sumi Dark / Washi Light, keyboard tab |
| QA-015 | Header search/theme/account components clip or overlap under Sakuga effects | Changed header theme switch to a standard accessible button with restrained transition; added intermediate two-row header and mobile wrap, min-width constraints | Check 1280, 1024, 780, 390 and 320 widths; toggle theme, enter search, open mobile nav |

**Files:** `src/app/page.tsx`, `src/app/qa-header-carousel.css`, and this QA journal. The page imports the collision-fix CSS after all other homepage styles so its layout fixes take precedence. Existing Sakuga primary CTA, input, tabs, rating, toast and auth checkbox remain in place. This is strictly UI / Preview work: no login backend, database, production promotion or `main` merge.

**Acceptance remains browser-dependent:** source-level changes, TypeScript, lint, and build success do not establish pixel-perfect results. Inspect the new Vercel Preview after CI passes and note any regressions in both themes.

## QA-016 — Sakuga Rating Toast Hidden at Footer (2026-11-21)

**Reported:** The Sakuga rating animation is attractive, but its one-line toast and large manga-style motion effects disappear behind the footer. The fixed-size toast also truncates verbose demo text.

**Root cause:** The toast was rendered inside the homepage `<main>` stacking context (`isolation:isolate`), while the footer has its own higher positioned stacking layer; `z-index:9999` on the nested toast cannot escape its ancestor stacking context.

**Fix:**
- Mount the official `sakuga-toast` through React's `createPortal` directly under `document.body`, instead of nesting it under the community/rating section.
- Use a hydration-safe browser check to avoid server/client markup divergence.
- Give the global toast its own theme-aware fixed overlay, high stacking order, clear bottom and side padding, and pointer access for the close button.
- Keep animation text within the upstream component's 236px single-line constraint (e.g. `Demo: 4/5 stars`), while retaining the permanent note that ratings are a preview and are **not saved**.
- Retain reduced-motion behavior from original Sakuga implementation.

**Verification:** TypeScript, lint, build, and Vercel Preview on exact final `development` SHA; browser regression at the footer for dark/light desktop, 390px and 320px mobile. Focus rating, select/clear stars, confirm toast stays above footer, dismiss using the built-in close button. Do not describe this as pixel-perfect until browser-confirmed.

## QA-017 — Integrated Sakuga Featured Carousel (2026-11-21)

**User-approved reference:** The featured banner should have **< / >** navigation at the LEFT and RIGHT edges of the artwork, with compact pagination dots at BOTTOM-RIGHT. The previously introduced stand-alone `FEATURED STORIES 01 / 02` bar was explicitly rejected and remains removed. The main art, title, synopsis, and CTA must remain readable.

**Implementation:**
- Restored a functional `featuredIndex` with wraparound previous/next and direct dot selection; both Washi Light and Sumi Dark demo features are supported.
- Uses the actual vendored MIT-licensed `sakuga-button` custom element with `variant="secondary"` for restrained manga-style arrow interaction. This avoids an overwhelming full-sized burst inside the carousel and still benefits from Sakuga's own reduced-motion behavior.
- Controls live INSIDE the hero, not in a separate section. Decorative scenery remains clipped, while the hero allows effects to extend without cutting the animation.
- On desktop, arrows are vertically aligned at the outside edges; pagination dots remain at bottom-right. On mobile/tablet, arrows move into a reserved bottom control lane, preventing title/CTA overlap. Native fallback controls remain accessible until the custom element loads.
- Each arrow contains screen-reader-only text, and dot controls have meaningful labels, active state and visible keyboard focus.
- No unrelated changes to the reader, authorization, backend, or production branch.

**Files:** `src/app/page.tsx` and `src/app/qa-sakuga-hero-nav.css` (loaded last).

**Acceptance checklist:** 
- [ ] Arrows animate on click/tap and correctly cycle between featured titles in both themes.
- [ ] Dots select the correct slide and reflect its selected state.
- [ ] Controls do not overlap title, description, Start Reading, or Browse Collection.
- [ ] Dots remain bottom-right; there is no standalone pagination strip.
- [ ] Check narrow widths 320/390, tablet 780/1024, and desktop 1366/1920.
- [ ] Reduced motion: effects are minimal or absent when OS preference is active.
- [ ] Confirm browser rendering on protected Vercel Preview; CI/build alone is not visual approval.


## QA-018 — Sakuga Full-Screen FX Overlaps Header (2026-11-21)

**User evidence:** A visible pink impact fragment appears above/near the homepage search input and theme switch; other compact UI controls may be covered by shared Sakuga animations. The user also requested a systematic inventory of ALL clickable surfaces and expanded safe Sakuga coverage, with no overlapping controls.

**Source-verified cause:** Each vendored Sakuga component contains the upstream animation core; it initializes `canvas.sakuga-fx` with `position:fixed; z-index:2147483000`. That global canvas paints over the page header regardless of the local React component or search container's `overflow:hidden`.

**Changes:**
1. `src/app/sakuga-interaction-guard.css` loads globally through `src/app/layout.tsx`; it forces global Sakuga effects canvas to `z-index:4!important`, while home/auth headers are opaque and isolated at `z-index:40`. Inner search stays clipped to its boundary and still uses the original Sakuga input.
2. `src/app/qa-interaction-coverage.css`, imported last on the homepage, adds *bounded Sakuga-inspired* ink-hover, focus, hatching and micro-transitions to header links, genre cards, manga cards, chapter rows, demo controls, filter actions and footer links. No giant explosions are attached to compact links.
3. Existing upstream Sakuga button, checkbox, input, tabs, rating and toast components remain active in suitable spaces. The original JS files are unchanged and retain MIT attribution.
4. Authentication/creator header, links, password reveal, Google preview CTA and native upload interactions receive restrained feedback. Dense input areas retain native semantics.
5. `docs/SAKUGA_INTERACTION_AUDIT.md` inventories clickable elements by route/surface and documents which use official Sakuga versus bounded CSS versus native.
6. `scripts/check-sakuga-guard.mjs` is invoked by GitHub CI to guard important source invariants and catch reintroduced header layer conflicts. It does not certify actual rendering.

**Acceptance:**
- [ ] No pink particles appear over search, theme, login icon or top-nav after typing/search focus and clicking Sakuga controls.
- [ ] No blue/pink shadows, particles or animation overflow over other tappable buttons.
- [ ] Dark/light themes, 320/390/780/1024/1280/1366/1920px remain readable and keyboard-accessible.
- [ ] Original Sakuga CTA, hero arrow, format tabs, rating, and toast interactions remain functional.
- [ ] Source guard script passes; TypeScript/lint/build green; Preview READY at final SHA.
- [ ] User visually checks protected Vercel Preview; browser confirmation is mandatory before pixel-perfect claim.

No `main` merge, PR, or production promotion.


## QA-019 & QA-020 — Remove Surprise Scrolling and Add Dedicated Pages

**Date:** 2026-11-21 | **Branch:** `development`

- **QA-019:** Genre cards no longer call `scrollIntoView()`. They only update the active genre filter and a polite inline result count. The user's scroll position stays under their control. The separate `/genres` page also filters in place.
- **QA-020:** Main header navigation now uses Next.js route links: Home `/`, Explore `/explore`, Library `/library`, Latest `/latest`, and Genres `/genres`. No hash-based section navigation. Active state is derived from `usePathname()` with `aria-current="page"`.
- **Pages:** `/explore` lists searchable and filterable sample titles; `/genres` shows genre selection and matching titles; `/latest` shows sample chapter updates. All include YOMIKURA branding, theme, safe Sakuga inputs/tabs and responsive navigation.
- **Library security:** `/library` redirects to `/login` until real authentication and storage are integrated, rather than displaying a falsely protected/private library. The login UI is still a preview and does not authenticate.
- **Navigation consistency:** Homepage hero browsing CTA and section View All links point to actual browsing pages. Shared footer links and auth-site Explore navigation also use routes.

### Acceptance tests
- [ ] Click any homepage category: content filters, but scroll position does not change.
- [ ] Click Explore, Latest, Genres from header: route changes to correct URL, not a homepage anchor.
- [ ] Directly open/reload `/explore`, `/latest`, `/genres`, `/library`; no 404.
- [ ] Click Library: redirect to `/login`; no fake user library exposed.
- [ ] Verify active nav indication matches path and keyboard focus remains visible.
- [ ] Both themes and 320px, 390px, 780px, 1024px, and 1440px viewport layouts do not overlap.
- [ ] Search, format tabs, and genre filtering still work without automatic scrolling.
- [ ] Verify actual rendered navigation with authenticated Vercel Preview browser; build green alone is not visual approval.
