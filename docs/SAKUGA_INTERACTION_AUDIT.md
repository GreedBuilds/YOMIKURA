# YOMIKURA — Clickable UI & Sakuga VFX Coverage Audit

**Date:** 2026-11-21  
**Branch:** `development`  
**Scope:** Implemented UI routes and shared components only, not proposed Reader/Author/Admin dashboards.

## Classification

- **Native Sakuga VFX** — a real upstream MIT-licensed `sakuga-*` custom element, already vendored under `public/sakuga-vfx/`. Its animation may emit a *global page canvas*.
- **Sakuga-inspired bounded interaction** — manga ink underline, hatching, local background or button/card motion, implemented with CSS and constrained to the individual element. **Not misrepresented as an upstream Sakuga component.**
- **Native for safety/accessibility** — form field, dense mini control or navigation link retained as a proper HTML input/button/anchor with focus and hover feedback. Do not nest a `<sakuga-button>` inside an anchor or wrap a form field with unsupported custom elements.

## Root Cause & Fix — QA-018 Header Particle Overlap

The original Sakuga JavaScript creates `canvas.sakuga-fx` with `position:fixed;z-index:2147483000`, placing foreground dust/wedges *above the entire page*, even the opaque navigation header. When the header search gains focus or a control animates near the top of the page, a pink shard appears across the search bar, as shown in the user screenshot.

**Fix:** `src/app/sakuga-interaction-guard.css` applies `z-index: 4 !important` to Sakuga's global effects canvas (including styles injected after load); existing homepage `.ym-nav` and auth `.site-header` receive an opaque `z-index: 40` and isolated stacking. This makes the header render *in front* of canvas effects, while leaving effects over the main content. The dedicated rating toast remains in a separate elevated portal. The compact search host and outer label also keep internal visuals within the search box.

This retains native Sakuga functionality, including the input's normal editable text and theme switch, without rewriting or removing the original licensed scripts.

## Homepage — Interactive Inventory

| Area | Clickable/input surface | Implementation | Coverage / rationale |
| --- | --- | --- | --- |
| Header | Logo / Home link | Bounded CSS hover/focus | Navigation remains a real link |
| Header | Home, Explore, Library, Latest, Genres | Bounded ink underline and active paper highlight | No global particles over adjacent nav labels |
| Header | Search input | **Native Sakuga input**, bounded parent and header layer guard | Search filters the example title list; pink full-screen particles cannot cover header |
| Header | Sumi Dark / Washi Light theme switch | **Native MIT-licensed `sakuga-toggle`** with compact toggle-only stage, theme-matched CSS sprite tint, accessible name and fallback | Checked state synchronized with `ThemeProvider`; official 43-frame animation, without expanding or clipping the header |
| Header | Log-in avatar | Bounded CSS hover/focus | Real link to existing login route |
| Header (mobile) | Menu open/close | Native button + subtle CSS hover/focus | Must not obscure navigation dropdown |
| Featured | Start Reading / Read Now | **Native Sakuga primary button** | Original high-impact control, given dedicated hero space; links to demo title list |
| Featured | Browse Collection / Add to Library | Bounded CSS link/button appearance | Preserves navigation semantics, no nested button |
| Featured | Previous / Next hero arrows | **Native Sakuga secondary buttons** | Reserved positions at banner edges; quieter squash, no full primary blast |
| Featured | Pagination dots (one per slide) | Native buttons + animated dot state | Keeps screen-reader labels/focus and avoids oversized explosions |
| Genres | All Genres + 9 category buttons | Bounded ink hatch + hovers/active highlight | 10 separate buttons; no overlapping canvas bursts |
| Trending | All Titles, Manga, Light Novels tabs | **Native Sakuga tabs** | Functional demo filter |
| Trending | Clear filters | Native button + bounded focus/hover | Small inline control, not a place for big particles |
| Trending | All rendered manga/light novel title cards | Bounded card lift/ink border + keyboard focus | Cards are anchors to login-preview route; no nested interactive children |
| Sections | View All links (Trending / Reading / Updates) | Bounded ink underline/focus | Real anchors, functional within current UI |
| Continue Reading | Example reading-history cards | Bounded hover/focus | Demo data only; card is a link |
| Latest Chapters | Chapter rows | Bounded hover/focus | Example entries; preserve text readability |
| Community | Join the Community link | Bounded button hover/focus | Link to registration, not fake server mutation |
| Community | Rating stars | **Native Sakuga rating** | UI demo only, nothing saved |
| Community | Toast/dismiss | **Native Sakuga toast** | Portaled above footer with short demo message |
| Footer | Explore / Readers / Creators links (3 each) | Bounded ink underline and keyboard focus | 9 real links, never animated overlays |

## Authentication / Creator UI — Shared Components

The `AuthScreen` component powers `/login`, `/register`, `/forgot-password`, `/reset-password`, `/verify-email` and `/author/apply`.

| Clickable/input surface | Implementation | Coverage / rationale |
| --- | --- | --- |
| Header brand, Explore, Log in, Join Yomikura | Bounded ink/link hover + focus | Real navigation semantics |
| Header theme switch | Native button + restrained feedback | Avoid global impact at the top of a form |
| Text, email, URL, password and multiline fields | Native inputs/textarea and keyboard focus | Keep autofill, validation, password manager and caret behavior intact; unsupported dynamic field types must not be forced into Sakuga input |
| Show / Hide password | Native button + tiny local emphasis | No particles near password box |
| Remember me | **Native Sakuga checkbox** | Official licensed checkbox with React state |
| Form submit | **Native Sakuga primary button** | Applies to Login/Register/Forgot/Verify/Reset/Author preview submissions |
| Continue with Google (preview-only) | Native button + bounded hover/focus | Not connected to OAuth; big success-like animation would mislead |
| Forgot password, account-switch and back links | Bounded ink underline + keyboard focus | Real links to existing routes |
| Creator upload area | Native file input + ink-border highlight | No actual upload; do not simulate success |
| Creator ownership agreement | Native checkbox | Long legal/rights text and form state should not be obscured by giant Sakuga checkbox glyphs |
| Login/registration footer links | Bounded ink underline + keyboard focus | Functional routes / external repository link |
| 404 Back to Yomikura | Native link + bounded interaction | Functional fallback |

## Native Sakuga Components Already Applied

| Component | Real usage | Motion scope |
| --- | --- | --- |
| `sakuga-button` | Primary CTA, auth submit, two hero arrows (secondary) | Larger motion reserved for open regions, reduced-motion aware |
| `sakuga-checkbox` | Remember Me | Authentication only |
| `sakuga-toggle` | Washi/Sumi theme on home and authentication headers | Actual 43-frame native art, browser fallback switch, theme context synchronization |
| `sakuga-input` | Homepage search | Header protected by global canvas layer guard |
| `sakuga-tabs` | Content type filters | Trending toolbar |
| `sakuga-rating` | Community demo rating | Demonstration; not saved |
| `sakuga-toast` | Rating feedback | Elevated body portal; independently themed |

**Not added solely for decoration:** `sakuga-radio`, `sakuga-slider`, `sakuga-progress`, `sakuga-tooltip`. Add these only when a real corresponding function exists. Excessive high-impact particles in every tiny link would harm usability and violate the user's no-overlap requirement.

## Source & QA Guardrails

- `src/app/sakuga-interaction-guard.css` — protects both home/auth headers and gives non-Sakuga authentication links restrained ink feedback.
- `src/app/qa-interaction-coverage.css` — scoped hover/focus/selection coverage for all homepage clickable surfaces.
- `src/app/qa-sakuga-hero-nav.css` — previous/next controls use official Sakuga secondary effects while dots remain separate and unobtrusive.
- `scripts/check-sakuga-guard.mjs` — automated source invariant tests preventing accidental regression of the layering guard and important interactions.
- `src/app/layout.tsx` and `src/app/page.tsx` import appropriate styles.

**Read-only browser acceptance checklist — still required on protected Preview:**

- [ ] Search focused and typed at top: no pink triangles/particles on the search boundary, theme or navigation.
- [ ] Press hero arrows while scrolled near header: no particles cover the search or other header links.
- [ ] Test Sumi Dark and Washi Light at desktop 1920/1366, small desktop 1280, tablet 1024/780, and phones 390/320.
- [ ] Navigation link, avatar, mobile menu, theme, search, category filter, type tabs, title cards and chapter links activate correctly.
- [ ] Primary Sakuga CTA and secondary arrows animate without obscuring nearby text/buttons.
- [ ] Auth forms: typing and password visibility do not break focus/caret; remember checkbox and submit are accessible.
- [ ] Rating toast remains above footer but does not block close/other UI.
- [ ] Keyboard tab focus visible on every link/button; no double pink outline inside search.
- [ ] OS reduced-motion request disables decorative transitions; reader page remains undecorated.

**Status:** Implementation and source audit completed. Only Vercel/CI status and protected browser screenshot comparison can validate live appearance. Do not claim pixel-perfect or backend completion without those checks.

## References / Rights

Sakuga VFX: https://github.com/finktheartist/sakuga-vfx (MIT; vendored notices under `public/sakuga-vfx/LICENSE`). YOMIKURA is a separate project. Only original/licensed artwork is intended for production content.

## QA-021 — Sakuga Required for Every Applicable Clickable Control

**User decision:** Real Sakuga-inspired animated feedback is required, not an optional static hover border. The official MIT Sakuga repository has no native anchor, genre-card or manga-card component, so YOMIKURA preserves native HTML semantics and uses a bounded adaptation of its ticks, lines, burst and kira motifs.

**Implementation:** `src/components/sakuga-interaction-layer.tsx` is mounted once in the root layout. Hover, pointer press, keyboard activation and visible focus fire a temporary local Canvas effect inside each semantic anchor, button or upload/checkbox label. It never animates a full-page overlay, never changes routing or scroll behavior, and honors `prefers-reduced-motion`. Official Sakuga controls are excluded to prevent double firing. Active animation clears after about half a second.

| Surface | Effect |
| --- | --- |
| All Genres and 9 genre cards; homepage and Explore/Genres/Latest | Local Sakuga wedges, manga speed lines, ring and glint |
| Header Home, Explore, Library, Latest, Genres | Local Sakuga compact impact; active page remains highlighted |
| Washi/Sumi theme switch, logo, account menu, mobile navigation | Local Sakuga compact impact |
| Trending, Continue Reading, Latest, catalog book and chapter cards | Local Sakuga card impact |
| Footer links, secondary CTA, View All, Clear Filters, pagination dots | Local Sakuga ink impact |
| Standard auth links, Google demo, show/hide password, upload area and agreement checkbox | Local Sakuga ink impact |
| Main CTA and featured arrows | Original native Sakuga buttons (unchanged) |
| Search, tabs, rating and notifications | Original native Sakuga inputs/tabs/rating/toast (unchanged) |
| Authentication submit and remember-me | Original native Sakuga button and checkbox (unchanged) |

**Design safeguards:** No nested button inside a link; no global overlay over search, title cards or footer; reduced-motion users retain visible focus; disabled buttons do not animate. Link targets and navigation behaviors are unchanged. Real browser review remains necessary to confirm visual results on desktop/mobile in both themes.

## Project Requirement — Sakuga-First Motion Standard (2026-11-23)

**User-approved direction for all YOMIKURA work:** The existing Sakuga VFX integration is the default motion library/design reference for new or revised Yomikura UI. Before inventing any new animation, inspect and reuse the vendored upstream components, the approved Sakuga interaction-layer motifs, and current role-preview adapters. Do not ship motionless default-looking interaction controls when a suitable Sakuga treatment already exists.

**Reference implementation inventory:**
- Original MIT-licensed `sakuga-button`, `sakuga-input`, `sakuga-tabs`, `sakuga-checkbox`, `sakuga-toggle`, `sakuga-rating`, and `sakuga-toast`, sourced from `public/sakuga-vfx/`, for controls that actually match those functions.
- Reusable bounded ring, ticks/wedges, manga speed-lines, burst, and kira/glint motifs in `src/components/sakuga-interaction-layer.tsx`. Use them for standard semantic HTML controls where the original web components are unsuitable.
- `src/components/preview/reader-sakuga-vfx.tsx` is the existing **Reader and Creator preview adapter**; its Author-specific style makes interaction feedback more visible, without altering Reader timings.
- The header's original theme switch retains its 43-frame Sakuga animation.

**Application rule:** Reuse the complete *available Sakuga animation vocabulary where appropriate*, not every effect on every control simultaneously. Animations must support navigation and user actions, be visible but not cover neighboring text, honor `prefers-reduced-motion`, preserve keyboard/focus/assistive-tech behavior, and keep overlays from blanketing the site header. Do not add decorative rating, slider, progress, radio, or toast components where no real functional requirement exists.

**Author Chapter Studio:** The custom story dropdown (rather than the system-native blue option menu) uses the existing Sakuga feedback for open/select and constrained lavender hover/enter transitions. Manga/Light Novel format toggles, chapter actions, file-upload buttons and selected states use the same Yomikura motion palette. Do not replace them with unrelated animation packages or one-off motion effects.

This requirement is intentionally recorded in the repo alongside the interaction audit for future work in Reader, Author and Admin areas; each screen must still be reviewed in its own scope.
