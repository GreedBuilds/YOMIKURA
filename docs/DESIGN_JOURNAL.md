# YOMIKURA 読み蔵 — Design & Development Journal

**Version:** 1.0 · **Started:** 2026-11-21

## Recording Rules

Log date, phase, stories, decision, implementation status, evidence, blockers, and next action. **Proposed**, **agreed**, **implemented**, **tested**, and **approved** are different statuses.

## Entry 001 — Product Foundations — 2026-11-21

**Status:** Product direction agreed; implementation pending.

- Name: **YOMIKURA 読み蔵**, manga and light-novel platform.
- Inspired by the NovelaArchives academic group project, independently rebuilt.
- Prioritize existing repository references: KomaEngine, Manga Viewer, Tuon Manga, Komu, and Prattyush Reader.
- Primary visual language: Sakuga VFX; shadcn/ui supports structural components only.
- Themes: Washi Light and Sumi Dark, comfortable manga paper/ink texture and selective halftone.
- Reader screen must avoid interruptive animation and preserve page legibility.
- Role model: Guest, Reader, Author, Admin.
- Guest reads public content; Reader accounts save personal data and permit moderated participation.
- Author may control **own** works only; Admin approves publications and manages site.

## Entry 002 — NovelaArchives Architecture Review — 2026-11-21

**Status:** Read-only static assessment.

The original private PHP project was reviewed for architecture and workflows. It is a book marketplace with buyer/seller roles, purchase/auction features, and text/PDF reading rather than a manga-first platform. Its monolithic areas, authentication approach, dependency practices, and repository hygiene favor a clean rebuild rather than direct inheritance.

**Decision:** Reference functionality and history, not source code by default. Verify collaborator permissions and third-party licensing before any selective reuse. Keep detailed security-review artifacts out of publicly released documentation until remediated and disclosure is appropriate.

## Entry 003 — Repository Initialization — 2026-11-21

**Status:** Repository created; no application implementation.

- GitHub: `GreedBuilds/YOMIKURA`, private, default branch `main`.
- Standard MIT license for original YOMIKURA source, credited to Armando R. Abarado Jr. (GreedBuilds).
- Root `README.md` includes origins, team appreciation, project scope, and planned stack.
- `SECURITY.md` establishes non-public vulnerability reporting and planned controls.
- Node.js `.gitignore` initialized.
- `development` intended for upcoming implementation changes.

## Decision Log

| Topic | Decision | State |
| --- | --- | --- |
| Source reuse | New clean codebase; source reuse subject to permission | Agreed |
| License | Standard MIT for original YOMIKURA work | Agreed |
| Security | GitHub security policy; no embedded credentials | Agreed |
| UI | Sakuga-centered manga identity, two themes | Agreed |
| Stack | Next.js + TypeScript + Supabase + Vercel | Proposed |
| Branch workflow | `main` baseline, `development` work | Agreed |
| Release | No deployment until testing and review | Agreed |

## Daily Log Template

### YYYY-MM-DD — Phase XX — Title

- **Stories:** US-...
- **Goal:**
- **Changes:**
- **Design/technical decisions:**
- **Tests and evidence:**
- **Risks/blockers:**
- **Status:** Proposed / Designed / Implemented / Tested / Approved
- **Next action:**

## Entry 004 — Authentication UI Implementation — 2026-11-21

**Branch:** `development`  
**Status:** Implemented in source; build and end-to-end testing pending.

Built the initial Next.js 16 + React 19 + TypeScript/Tailwind project shell with responsive Login, Register, Forgot Password, Email Verification, Reset Password, and Author Application routes. Added a small preview homepage linking the pages. Applied Washi Light and Sumi Dark theme tokens, manga panel/brush motifs, and project-generated illustration crops.

Imported the **original** Sakuga VFX `sakuga-button` and `sakuga-checkbox` custom elements from the official MIT-licensed repository with the upstream license preserved. Primary button, remember-me checkbox, and selected UI transitions follow the Sakuga design source; native validated text/password fields remain accessible.

No identity provider, database, author-approval workflow or production hosting is connected. Forms intentionally report preview-only status, never successful account creation.

**Next actions:** Resolve dependency lockfile, check CI build, inspect responsive browser screenshots, add Supabase Auth with secure callback and server-side RLS/ownership controls after setup.


## Entry 005 — CI Verification — 2026-11-21

**Branch:** `development`  
**Status:** Automated build checks passed; browser/production authentication tests pending.

GitHub Actions [run 44901147098](https://github.com/GreedBuilds/YOMIKURA/actions/runs/44901147098) completed successfully with Node 22: npm install, `tsc --noEmit`, ESLint, and `next build`. The earlier failed runs identified a JSX escaping issue and React theme-state lint/type issues; both were corrected before this successful run.

The successful build proves source compilation and lint compliance, **not** live account functionality, pixel-perfect visual parity, accessibility certification, or production readiness.

## Entry 006 — Graphify Code Knowledge Graph — 2026-11-21

**Branch:** `development`  
**Status:** Project integration files committed; Codespaces install and graph extraction not yet runtime-verified.

- Confirmed official reference: `Graphify-Labs/graphify`; official PyPI package `graphifyy`.
- Added `scripts/setup-graphify.sh` to install a pinned isolated CLI (v0.9.114), register the official project-scoped agent skill and VS Code Copilot integration, and generate `graphify-out/graph.json` / `graph.html` locally using `--code-only`.
- Configured the Codespaces development environment to execute this script after npm dependencies are installed.
- Excluded `graphify-out/` from Git to avoid committing private derived source relationships.
- Documented safe operation and graph refresh in `docs/GRAPHIFY.md`.
- Graphify maps the codebase. Manual user stories and the design journal still own product requirements and decisions; Graphify does not replace them.

**Verification needed:** Run the setup script in the current Codespace, verify `graphify god-nodes --top 5` and open `graphify-out/graph.html`. No cloud graph sync, MCP service, or production runtime change.

## Entry 007 — Codespaces QA Environment Repair — 2026-11-21

**Branch:** `development`  
**Status:** Repo-side fix committed; live Codespace rebuild not performed.

- Observed the existing `psychic-space-yodel` Codespace was active on `development`, with Next.js-generated `next-env.d.ts` and `tsconfig.json` modifications, a locally untracked `package-lock.json`, and Graphify agent skill outputs. No evidence of a broken repository build.
- Found multiple open development server terminals. A subsequent Next.js process had moved from occupied port 3000 to 3001.
- Added `scripts/ensure-dev-server.sh` and changed `.devcontainer/devcontainer.json` to avoid starting another server when port 3000 is already occupied.
- Made Graphify setup best-effort, so an optional developer tool install will not block the core Next.js QA environment.
- Added safe rebuild and port-troubleshooting guidance to `docs/QA_PREVIEW.md`.
- Preserved local uncommitted changes; did **not** rebuild/reset the running Codespace, merge, or deploy.

**Remaining verification:** After the running Codespace has adopted the updated container config, verify one Next.js dev server on port 3000, no extra server on 3001, and browser QA loads normally.

## Entry 008 — Consolidated Homepage QA-001 through QA-007 — 2026-11-21

**Branch:** `development`  
**Status:** Implementation committed, automated build and deployed-browser review to be verified.

Seven user-reported visual issues were grouped into one design-fidelity pass: category spacing, duplicate numbers embedded in mockup cover crops, hero arrows, tiny lower-section text, overcompressed layout, weak footer, and missing visible washi/sumi textures.

**Code changes:** Reworked homepage category filtering with an All Genres option, grouped carousel navigation, replaced the thin footer with Explore/Readers/Creators columns, added a dedicated responsive typography/layout stylesheet, improved card and progress sizes, and cropped the reference-derived cover sprites to hide printed ranking numerals while preserving the single HTML rank badge. Reinforced paper grain and halftone patterns without touching any future chapter reader rendering.

**Decision:** Prefer comfortable human-readable proportions over packing five miniature cards into every viewport width. Cards reflow across breakpoints; keep user-approved illustration assets and legitimate Sakuga effects. Footer navigation only links to existing routes and anchors.

**Evidence and remaining work:** `docs/QA_HOMEPAGE_2026-11-21.md` maps each finding to a code change and browser acceptance checks. Automated source/CI and live Vercel Preview need to be checked on the final commit; do not claim pixel-perfect parity without screenshot comparison. No PR, merge or production release.

## Entry 009 — Artwork Cleanup & Sakuga Integration — 2026-11-21

**Branch:** `development`  
**Status:** Implemented; final CI/preview and signed-in browser QA pending.

The second user QA set (QA-008–012) identified screenshot-embedded carousel arrows, dots, rank borders and black strips; an extra search outline; duplicate Home/Explore icons; and insufficient real Sakuga VFX use.

**Resolution:**
- Generated new clean Sumi Dark and Washi Light hero illustrations with no UI text/controls.
- Composed new cover sprites from illustrated character portions only, without screenshot borders or embedded ranking numbers.
- Changed cover/background CSS references to standalone `yomikura-*.webp` assets while preserving the separate HTML rank badge.
- Unified search focus to the outer search container; retained a native fallback input.
- Assigned Home its own house icon; kept Explore's compass icon.
- Installed original MIT-licensed Sakuga Input, Tabs, Rating and Toast components (in addition to Button and Checkbox), with React state bridges and fallbacks; tabs filter demo content, rating demonstrates effects without saving to a database, and theme uses a compact Sakuga action.
- Preserved responsive QA-001–007 layout/typography changes and reduced-motion handling.

**Tradeoff:** The upstream Sakuga Toggle component has a large animated sprite and tall effect margins, so the compact theme switch uses the official Sakuga Button instead of loading the heavy toggle into the header. Similarly, the original Sakuga Progress widget is not forced into tiny reading-progress cards.

**Evidence:** `docs/QA_HOMEPAGE_2026-11-21.md`; GitHub CI and Vercel Preview must be verified at the final commit. No merge, PR or production release.

## Entry 010 — Hero Pagination and Header Collision Fixes — 2026-11-21

**Branch:** `development`  
**Scope:** QA-013, QA-014, QA-015, following user screenshot review.

- Moved the hero carousel arrows and dot indicators out of the hero artwork and into a separate flow-based strip below the featured section. The hero is now content-sized (with a minimum height), preventing primary action buttons from sharing the same absolute coordinates as navigation.
- Replaced the harsh and misaligned active Home underline with a subtle tab highlight; retained the keyboard focus indicator and distinct Home/Explore icons.
- Avoided applying a Sakuga impact animation within the compact theme/profile header group: the theme switch is now a native accessible button with restrained hover movement. Sakuga remains present on the actual primary CTA, search input, title-format tabs, ratings demo, toasts and authentication checkbox.
- Added an intermediate two-row header for tablet/small desktop widths and stable stacked navigation/search for narrow mobile screens, with explicit min-width and overflow rules.
- Scope is visual UI and interaction only; `main`, backend routes and production were untouched.

**Validation:** GitHub CI TypeScript/lint/build and Vercel Preview needed on final commit. Visual comparison in the authenticated browser must still verify Sumi Dark/Washi Light and widths 320/390/780/1024/1366/1920.

## Entry 011 — Rating Toast Layer Isolation Fix — 2026-11-21

**Branch:** `development`. **Issue:** QA-016 (Sakuga rating toast appears behind the footer, message gets cut).

**Decision:** Treat ephemeral toasts as global feedback rather than children of a particular page section. We preserve the original Sakuga component and portal it to `document.body` with its own high-priority theme-aware stacking surface, outside `main` and footer layering. The animation text is reduced to fit the upstream 236px one-line UI; the longer demo-only warning stays in the rating section.

**Affected files:** `src/components/sakuga-experiences.tsx`, `src/app/qa-clean-art-and-sakuga.css`, and QA documentation. No database, `main` merge, or production release.

**Verification:** Pending final CI and browser comparison on the updated Vercel Preview.

## Entry 012 — Sakuga Edge Controls in Featured Banner — 2026-11-21

**Branch:** `development`.

The user rejected the extra 01/02 Featured Stories strip and provided an annotated mockup showing left/right arrow controls integrated into the featured artwork and unobtrusive dots at bottom-right. The reference for animation is the official `finktheartist/sakuga-vfx` gallery and `button` component.

**Decision:** Restore a working carousel that changes the featured title but keep navigation *inside the hero*, and use the upstream Sakuga **secondary** button animation for the left/right arrows. Unlike the primary impact variant, the secondary arrow response is restrained and less likely to obscure the artwork. Keep pagination as small, accessible native buttons. Use a reserved navigation lane on narrow devices so active reading CTAs are not obscured.

**Source changes:** `src/app/page.tsx`, `src/app/qa-sakuga-hero-nav.css`.

**Status:** Committed; CI, Vercel Preview, and browser-level validation are recorded separately. No pull request, `main` merge, or production promotion.


## Entry 013 — Sakuga Interactive-Surface Audit and Header Canvas Guard — 2026-11-21

**User feedback:** Pink animated shards extend across the homepage header/search when interacting with Sakuga components. Requested tracking for every clickable surface and appropriate Sakuga application everywhere it fits, without visual overlaps.

**Investigation:** Verified that the upstream Sakuga VFX animation core uses `canvas.sakuga-fx` at fixed viewport positioning and `z-index:2147483000`, which escapes local search clipping. Thus, this was not simply an input outline or padding problem.

**Decisions:**
- Keep authentic upstream Sakuga effects for high-value action controls, tabs, search and demo rating, but layer its *global particle canvas below opaque home/auth header surfaces*.
- Keep original licensed scripts untouched; use a global CSS guard with higher cascade importance plus isolated headers. The toast uses its own previously installed high-priority portal.
- Use restrained manga ink-inspired CSS states on navigation, text links, cards, genre selection and other compact click targets. Those are explicitly **Sakuga-inspired**, not falsely labeled as native components.
- Keep native password, upload and form fields for accessibility, focus/caret behavior and reduced clutter. No nested buttons inside anchors; no animation implying unauthenticated preview actions were saved.
- Create a route-level clickable inventory and source regression checks as part of CI. Real browser QA is still necessary.

**Artifacts:** `src/app/sakuga-interaction-guard.css`, `src/app/qa-interaction-coverage.css`, `scripts/check-sakuga-guard.mjs`, `docs/SAKUGA_INTERACTION_AUDIT.md`, `.github/workflows/ci.yml`.

**Scope:** UI Preview, `development` only. No PR, production release or `main` merge.


## Entry 014 — Real Page Navigation and Non-Scrolling Category Filters — 2026-11-21

**Branch:** `development` | **QA IDs:** 019, 020

The user reported two navigation regressions: selecting a genre unexpectedly moved the scrollbar to Trending Manga, and clicking the primary Explore/Latest/Genres links only jumped to sections within the homepage.

**Decision:** Navigation and filtering are different interactions. Category selection updates the filter state only, preserving the user's scroll position; navigation opens a dedicated URL and has an accurate active indicator. Shared header/footer components prevent the homepage and browsing pages from diverging.

**Implementation:** Extracted fictional catalog data for reuse; introduced `CatalogHeader` and `CatalogFooter`, dedicated `/explore`, `/genres`, and `/latest` preview pages; provided `/library` with an explicit login redirect until real auth is wired; replaced homepage hash links and scrolling handlers. Maintained Washi/Sumi design, safe Sakuga controls, responsive layouts, and original fictional content notices. Auth screens' Explore link now points to `/explore`.

**Verification:** GitHub CI (typecheck, lint, build), Next.js route generation, and Vercel Preview on final commit; browser review needed for both themes and mobile/desktop. No change to `main`, production, or backend.

## Entry 015 — Sakuga Required Without Overlapping (2026-11-21)

QA screenshots exposed missing click animation on category tiles, primary nav and the theme toggle. Decision: retain official Sakuga Web Components where available, and add an MIT-attributed, element-bounded Canvas adaptation of the same wedges/speed lines/impact-ring/kira glint motifs for links, genre tiles, manga cards, footer, compact controls and auth form labels. The local canvas is noninteractive and limited to its own target. Reduced-motion and real semantic anchors/buttons are preserved. See `docs/SAKUGA_INTERACTION_AUDIT.md`. Changes limited to `development`, subject to CI and visual QA.


## Entry 016 — Authentication UI Readability & Layout Repair — 2026-11-22

**Scope:** QA-022; UI/design only. User requested a focused cleanup of the Login page screenshot and all shared authentication views, with **no backend, database, auth provider, requests or migrations**.

The prior Login view deliberately hid its left-story title and description, used a 3+1 feature grid, placed portrait artwork into a small area surrounded by empty space, squeezed the form into a narrow card, and had a thin low-readability footer. The password-eye control was also subject to conflicting hover transforms. Introduced `src/app/auth-layout-qa.css` as a scoped post-global visual patch restoring the left editorial panel, enlarging art, making features 2×2 with readable descriptions, expanding the form and field controls, stabilizing password-eye placement and Sakuga field clipping, and improving tablet/mobile split-view and footer.

**Invariant:** all sign-in, register, recovery, verification, and author screens remain UI-only previews, with no credential transmission. No PR, `main` merge or production promotion. CI and actual visual QA required.


## Entry 017 — Auth Full-Bleed Canvas & Shared Footer — 2026-11-22

**QA IDs:** 024, 025. User identified side gutters on the login page and a mismatch between the Login and landing footers.

The auth stage's `max-width: 1740px` exposed exterior strips on wider screens. Decision: allow full viewport width for its split-screen background while preserving constrained inner editorial content and readable form. The standalone auth `SiteFooter` was replaced by the **same `CatalogFooter` component used on the landing page**, with shared CSS and theme tokens in a height-neutral wrapper. This removes footer duplication, keeps navigation identical and prevents future design drift.

Scope is frontend UI only; no backend, PR, merge, or production promotion. CI and browser comparison required.


## Entry 018 — Authentication Section Rhythm and Boundaries — 2026-11-22

The user identified header/main and main/footer transitions as visually cramped after the full-width auth repair. **Decision:** Use a small *internal* top and bottom breathing band on the auth stage (desktop ~22–34px top / 30–42px bottom; mobile 14px/22px), with unobtrusive paper-ink texture and borders. Keep the page edge-to-edge, keep the actual shared `CatalogFooter` component, maintain both themes and existing Sakuga controls. No layout redesign, backend, migration or auth integration. See QA-026 in `docs/QA_AUTH_2026-11-22.md`.



## Entry 019 — Reverse Over-Decorated Auth Boundary Strips — 2026-11-22

User QA showed the previous QA-026 separation as two visible empty bands above and below the login split-screen. This was a layout regression: `padding-block` and extra borders on the outer `auth-body` generated empty decorated stripes and pushed the footer down.

**Decision:** Remove those external bands rather than adding more CSS or overlays. Readable interior spacing already exists in each story/form panel. Preserve full-width layout, the exact shared homepage footer, theme consistency and original Sakuga interactions. Add a regression guard against restoring the rejected padding. No backend work, no `main` changes or production release.


## Entry 020 — Original Two-Panel Manga Scene on Auth Pages — 2026-11-22

QA-028: A user screenshot showed the Login illustration's right half as a large decorative empty pane; source confirmed it was a CSS concentric-ring and halo motif rather than a missing asset. We preserve the existing manga-reader illustration in both themes, replace the empty visual with **original inline SVG manga art** (moon, Japanese-style castle, sakura branches, halftone, frame accents) that completes the spread, reduce the ring motif, and retain the Japanese vertical caption. The detailed second panel is hidden on smaller screens for legibility. Existing auth forms, Sakuga controls, full-bleed layout and shared footer are unchanged. No backend, auth, PR or `main` changes.


## Entry 021 — Replace Flat Vector Auth Scene With Existing Manga Paintings — 2026-11-22

After user review, QA-028's original SVG castle was rejected because it was icon-like and inconsistent with the highly detailed manga-girl artwork. **Revised design decision:** use the same original painted hero artworks already shipped with YOMIKURA as the right-hand atmospheric scene, cropped to keep other characters out of the frame. The existing manga-girl portrait remains separate in the foreground; the scene blends using a gradual mask, without an added poster border. Theme-specific paintings keep Washi Light and Sumi Dark cohesive. Mobile/tablet show the portrait alone. No changes to login form, footer, auth behavior, backend, GitHub main or production.


## Entry 022 — Fix Duplicate Character in Auth Spread — 2026-11-22

User screenshot showed an unintended second manga character on the right of Login because the previous background crop used the homepage character-bearing hero banner. Replaced it with a **character-free detailed moonlit Japanese castle and sakura scene** from the existing QA artwork; used an optimized WebP under `public/art/auth-scenery-sakura.webp`. No new generation for this code fix. Maintained the left portrait, masked blending, existing light/dark theming, mobile hiding, auth form, footer and Sakuga VFX. Added an automated guard prohibiting the hero image backgrounds in auth scenery. Frontend `development` only, no `main` merge or backend.


## Entry 023 — Commit to One Full Manga Illustration for Auth — 2026-11-22

The user selected a specific full-spread image as the preferred result and rejected the patchwork presentation of manga girl + scenery. **Final UI decision:** one continuous artwork sourced from the selected existing YOMIKURA mockup; never reconstruct it by layering two disparate images. The `AuthShell` now uses Next.js `Image` with a single 627:422 WebP asset, a natural aspect-ratio container and `object-fit: contain`. All duplicate castle/moon/caption/character layers are removed. Compact mobile layout uses the same artwork at reduced prominence. Scope limited to shared frontend auth illustration and its regression guard; no backend, PR or `main` changes. Preview and browser QA pending.

## Entry 024 — Responsive One-Line Auth Heading — 2026-11-22

At user's request, refined only the editorial heading typography: the approved “Find a world between the pages.” text remains unchanged, with italic lavender emphasis; at desktop widths from 1261px it appears on one line via responsive font scaling and no-wrap. Smaller tablet/mobile viewports preserve natural wrapping for readability. No change to selected single artwork, login form, footer, Sakuga, backend, or `main`. CI and Preview browser QA required.
