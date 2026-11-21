# YOMIKURA 読み蔵 — Development Roadmap

**Planning baseline:** v1.0 · **Updated:** 2026-11-21  
**State:** Requirements agreed; implementation has not started.

## Product Scope

Manga and light novels, guest-accessible public reading, account-synced reader data, author-managed submissions, admin moderation, and a unified Sakuga-inspired aesthetic.

## Phase Tracker

| Phase | Scope | Exit Criteria | Status |
| --- | --- | --- | --- |
| 00 — Research | Review source references, reuse rights and architectural risks | Reference and licensing decisions recorded | In progress |
| 01 — Requirements | Stories, roles, permissions, data schema | Backlog and access matrix approved | Planned |
| 02 — Design | Washi Light and Sumi Dark UI, manga styling, responsive screens | Screens and interaction states reviewed | In progress — auth UI drafted |
| 03 — Repository & CI | Git structure, tooling, linting, test skeleton | Reproducible build with green CI | In progress — CI green; lockfile and browser tests pending |
| 04 — Identity | Auth, sessions, RLS, role assignment | Guest/Reader/Author/Admin access tests pass | Planned |
| 05 — Discovery | Home, catalog, search, filtering, title detail | Browse flows work on desktop and mobile | Planned |
| 06 — Readers | Manga page reader and novel text reader | RTL/LTR/vertical navigation works; accessible controls | Planned |
| 07 — Personal library | Follow/favorites, resume, history | Progress persists securely across devices | Planned |
| 08 — Author workspace | Owned titles, drafts, uploads, submissions | Ownership enforcement; approval workflow test | Planned |
| 09 — Admin workspace | Users, titles, publication reviews, moderation | Authorized staff actions audit-logged | Planned |
| 10 — Community | Comments, ratings, reports, notifications | Login-gated posting and moderation pass tests | Planned |
| 11 — QA & hardening | Security, accessibility, performance, responsive | Automated checks and manual test evidence | Planned |
| 12 — Release | Hosting, storage, backups, deployment and monitoring | Production readiness checklist approved | Planned |

## Design Authority

- **Primary:** Sakuga VFX visual language, manga panel rhythm, restrained impact interactions.
- **Secondary:** Tailwind + reskinned shadcn/ui; GetLayers optional inspiration.
- **Themes:** Washi Light and Sumi Dark, controlled contrast and fine textures.
- **Reading screens:** Quiet, distraction-free, readable; no decorative effects over chapter artwork.
- **Performance:** Image lazy loading/preloading and respectful motion-reduction handling.

## Technical Direction (Proposed, Not Implemented)

Next.js / React / TypeScript; Tailwind / shadcn/ui / Sakuga VFX; Supabase Auth / PostgreSQL / RLS / Storage; Zod / Vitest / Playwright; Vercel deployment, subject to cost and hosting policy review.

## Guardrails

- No direct migration of the existing NovelaArchives PHP implementation.
- Reference repositories guide design and engineering; source reuse must pass licensing review.
- No publishing third-party manga or novel content without permission.
- Every completed task requires a linked story, tested acceptance criteria and a journal entry.
- Keep `main` for reviewed baseline, `development` for active changes, with PRs only by explicit request.

## Milestone Decisions

**MVP milestone:** Complete Phases 00–09 with basic guest reading and account-backed progress.  
**Community milestone:** Phase 10 adds moderated reader interactions.  
**Production milestone:** Phases 11–12 after security and content-licensing review.
