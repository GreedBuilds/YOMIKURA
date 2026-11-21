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
