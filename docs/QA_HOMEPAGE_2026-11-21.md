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

- `public/sakuga-vfx/button.js` — primary CTA and theme-action feedback
- `public/sakuga-vfx/checkbox.js` — authentication forms
- `public/sakuga-vfx/input.js` — search focus and typing dust
- `public/sakuga-vfx/tabs.js` — functional manga/light-novel format filters
- `public/sakuga-vfx/rating.js` — interactive **demo-only** star rating
- `public/sakuga-vfx/toast.js` — feedback when demo rating changes

These are upstream MIT-licensed components, not CSS animations masquerading as Sakuga. Original upstream notices remain under `public/sakuga-vfx/LICENSE`. We do not install the 500KB animated toggle in the compact header: a real Sakuga animated button is used for the theme action to preserve compact layout and performance.

**Important:** Sample ratings, comments, manga, reading progress and account actions are not real backend data. The rating demo explicitly states **nothing is saved**; no success message implies a real submission.

### Pending Acceptance Checks

- [ ] Dark and light hero images have no dots, arrows, black bars, lettering or button fragments.
- [ ] Every manga card and thumbnail contains art only, with one actual rank number where intended.
- [ ] Search has one clear focus boundary, accepting typing without resetting the caret.
- [ ] Home and Explore icons differ.
- [ ] Sakuga search, category tabs, theme switch, rating and toast respond to keyboard/pointer events.
- [ ] Filters work for All, Manga and Light Novels without fake database changes.
- [ ] No horizontal overflow or broken assets at 320px, 390px, tablet and desktop.
- [ ] CI and Vercel Preview pass on the exact final commit.

Browser screenshots and interaction testing remain mandatory before calling these changes fully visually approved.
