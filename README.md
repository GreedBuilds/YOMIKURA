# YOMIKURA 読み蔵

**A Japanese-inspired manga and light novel reading and publishing platform.**

> **Status:** Pre-alpha UI implementation on the `development` branch. Authentication screens are interactive design previews; no account backend or deployment is connected.

YOMIKURA is an independently developed reimagining of the academic project **NovelaArchives**, with a manga-first user experience, accessible reading, a unified Sakuga-inspired design language, and a maintainable modern architecture.

## Product Vision

A reader-focused home for **authorized** manga, webcomics, and light novels: browse and read public chapters without creating an account, or sign in to keep a personal reading library, progress, comments, and ratings synchronized.

### Four Access Levels

| Access | Intended Capabilities |
| --- | --- |
| **Guest** | Browse, search, and read public content without login; view comments and ratings |
| **Reader** | Guest features plus personal library, recently read, bookmarks, comments, and ratings |
| **Author** | Reader features plus managing and submitting **own** titles and chapters for approval |
| **Admin** | Site-wide content review, publication control, user/role management, and moderation |

Features above describe **planned requirements**, not released functionality. Guests do not have account-synced reading history. Posting comments and submitting ratings will require a registered account.

## Planned Technology

- **Web application:** Next.js, React, TypeScript
- **UI & styling:** Tailwind CSS, customized shadcn/ui
- **Visual identity & effects:** Sakuga VFX, Washi Light / Sumi Dark themes
- **Database & authentication:** Supabase PostgreSQL, Auth, and Row Level Security
- **Media:** Supabase Storage (evaluate bandwidth and cost before public launch)
- **Validation & testing:** Zod, Vitest, Playwright
- **Deployment:** Vercel (hosting policy and scalability to be verified before release)

The stack is a **proposal** until dependencies are installed, tested, and reviewed.

## Design Principles

- Feels unmistakably **manga-inspired**, not a generic anime-themed dashboard
- Light and dark mode with subtle washi/sumi texture and selective halftone accents
- Sakuga-inspired feedback for selected actions, never at the expense of usability
- Clean, distraction-free manga and novel readers, RTL/LTR and vertical reading modes
- Responsive, keyboard accessible, readable, and motion-reduction aware
- Component consistency and documented design decisions

## Planning & Development

The repository will maintain a requirements backlog, phase roadmap, and decision journal under `docs/`.

1. Source research and permissions review
2. User stories, roles, schema, and acceptance criteria
3. Light/Dark UI design system and interface review
4. Application architecture and authentication
5. Catalog, manga/novel readers, history, and personal library
6. Author workflow, admin moderation, community features
7. Security, accessibility, tests, and deployment

**Branch strategy:** `main` for approved baseline; `development` for ongoing work. No automatic PR or merge is planned.

## Project Origins & Acknowledgments

YOMIKURA is an independent successor concept inspired by **NovelaArchives**, an academic group project in which **Armando R. Abarado Jr. (GreedBuilds)** participated as a developer.

The original collaborative experience helped shape the project's direction. Appreciation is extended to the **NovelaArchives development team** for that shared work and the ideas that emerged from it.

YOMIKURA is intended to have its **own codebase and architecture**. This acknowledgment does **not** claim exclusive ownership of NovelaArchives or imply permission to copy or relicense its source code and assets.

### Technical References

We are studying these projects for patterns, not automatically importing their code:

- [KomaEngine](https://github.com/komaengine/komaengine) — publishing workflows, roles, moderation
- [Manga Viewer](https://github.com/tokagemushi999/manga-viewer) — dedicated manga reading interactions
- [Tuon Manga](https://github.com/tuon1602/manga-reader) — catalog and responsive UI patterns
- [Komu](https://github.com/TigerHix/komu) — reading modes and progress
- [Prattyush Manga Reader](https://github.com/Prattyush15/manga-reader) — browse and favorites UX
- [Sakuga VFX](https://github.com/finktheartist/sakuga-vfx) — manga-inspired interaction design

Third-party licenses, art/content rights, and attribution must be individually reviewed before incorporating source or media. Only content with appropriate publishing rights may be hosted.

## Developer Knowledge Graph — Graphify

YOMIKURA uses the official [Graphify](https://github.com/Graphify-Labs/graphify) tool to map code relationships during development. It is a **local developer tool**, not an application feature or an external hosted data service.

New GitHub Codespaces install Graphify automatically after the npm setup. For an **existing Codespace** on `development`, run:

```bash
git pull --ff-only origin development
bash scripts/setup-graphify.sh
```

Then open `graphify-out/graph.html`, or query the graph with `graphify query "authentication components"`. This initial setup scans code locally without sending the project to an LLM or cloud service. Generated `graphify-out/` is not committed.

See [Graphify developer guide](docs/GRAPHIFY.md) for commands, refresh rules, and privacy notes.

## Security

See [SECURITY.md](SECURITY.md) for vulnerability reporting and the early-stage security policy. Do not disclose potential security issues or sensitive credentials in public issues.

## License

YOMIKURA's **original source code** is licensed under the [MIT License](LICENSE), subject to third-party licenses and rights for incorporated materials. The MIT license does not grant rights to third-party manga, artwork, or original NovelaArchives code.

## Preview the Authentication UI

The first live-code UI phase has been implemented on `development`.

```bash
git switch development
npm install
npm run dev
```

Open `http://localhost:3000` and navigate to Login, Register, Forgot Password, Email Verification, Reset Password or Author Application.

`npm run typecheck`, `npm run lint`, and `npm run build` are available for verification. GitHub Actions successfully verified dependency installation, TypeScript, ESLint, and the Next.js production build on 2026-11-21. Local browser and accessibility review remain pending.

### Current Interactive Design

- Responsive, illustrated manga-panel authentication pages
- Washi Light / Sumi Dark theme toggle with stored preference
- Official MIT-licensed Sakuga VFX buttons and checkbox, plus homepage input, tab filters, demo rating and toast feedback
- Clean independent hero artwork and re-cropped sample covers (no screenshot buttons, page dots or rank labels)
- Homepage visual QA documented in [QA-001 through QA-012](docs/QA_HOMEPAGE_2026-11-21.md)
- Basic form validation, password reveal, visible UI-preview feedback
- Original generated YOMIKURA artwork, resized for the auth experience

**Auth is not connected.** Form submissions do not create or authenticate accounts, send emails or upload files. Google sign-in is intentionally disabled until proper OAuth configuration and verified callbacks are implemented. See [Authentication UI Notes](docs/AUTH_UI_IMPLEMENTATION.md), [Third-party Notices](docs/THIRD_PARTY_NOTICES.md), and [Security Policy](SECURITY.md).

