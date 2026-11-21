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
