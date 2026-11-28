# Yomikura Backend Implementation Status

## Supabase project-slot follow-up — November 28, 2026

User confirmed that `gabayiskolar-dev` in `The Prompters` is an obsolete copy and requested deletion to free a project slot. Connected Supabase integration exposes project pause/restore but **not permanent project deletion**. Paused `gabayiskolar-dev` via supported `pause_project` operation; verified status `INACTIVE` for project `jchbbechdldfcyralrln`. **Not deleted.** No tables, users or files intentionally deleted; restoring the project remains possible.

Supabase documentation confirms paused projects do not count toward the two-active-free-project quota. Nevertheless, creation of a separate `Yomikura` project in Singapore was still rejected after the old project had become inactive and after a retry. Provider error names organization member `Rikitu03` as exceeding the two-active-free-project limit across organizations they own/administer. The Supabase connection only lists `gabayiskolar-dev`; the other projects contributing to that person's quota are not accessible. **Do not pause/delete unknown third-party projects.**

Next prerequisite: project-owner/account operator checks all active Free projects in other organizations where `Rikitu03` has Admin/Owner role and frees an available slot, or changes organization role/membership as appropriate. To permanently delete the old copy, an authorized operator can use Supabase Dashboard > Project Settings > General > Delete project, after confirming irreversible loss of DB, Auth, Storage and backups. Current connector cannot perform the deletion.

## Latest verified checkpoint — November 28, 2026

**Current state:** PARTIALLY IMPLEMENTED; backend not deployed to production and not verified live.

**Blocking provider response:** Supabase rejected creation of a separate `Yomikura` project in `The Prompters` (Singapore) due to an organization member having reached the active-free-project allowance (2-project limit). User previously approved a separate project; monthly cost quote was $0. No project was created and the unrelated `gabayiskolar-dev` project was not modified. A project slot must be freed by its authorized owner or an eligible plan upgrade approved before continuing. Do not retry create without a changed prerequisite.

**GitHub branch:** `feature/secure-auth-backend-20261128`, PR #2 (draft; not merged). Keep production frontend unchanged until live tests pass.

**Verification evidence:** Vercel feature preview build `dpl_3CEtGL5WnYwtpXbYqiZc7g3AyaAK` was READY for commit `4f3594d` (Next.js compilation and TypeScript). Latest migration files passed real PostgreSQL syntax parsing via `pgsql-parser`: `identity_foundation` (36 statements), `content_workflows` (100 statements), and `atomic_workflow_transitions` (11 statements). Parser success does NOT verify SQL execution, trigger semantics, RLS policies or data integrity in a live database.

**New prepared API contracts (not connected to frontend):**
- Public: `/api/catalog`, `/api/catalog/[slug]`.
- Reader: `/api/reader/library`, `/api/reader/progress`.
- Author: `/api/author/stories`, `/api/author/stories/[id]/chapters`, chapter editing, review submission and applications.
- Community: `/api/community/ratings`, `/api/community/comments`, `/api/community/reports`.
- Admin: dashboard metrics and review decisions for author applications, chapters and series.
- Database tables include profiles, applications, audit events, series, chapters, chapter pages, library, progress, ratings, comments, reports, schedules, homepage features, notifications and moderation actions.

**Major unfinished work:**
1. Resolve Supabase free-project quota using authorized account actions. Never delete/pause unrelated projects.
2. Create dedicated Supabase project, configure keys and Auth redirects/mail provider; apply and verify three migrations.
3. Configure server-only `SUPABASE_SECRET_KEY` in Vercel, never in GitHub/browser; provision initial Admin only with operator-controlled script and verified secret.
4. Test signup/login/password reset/verification/logout, session refresh, direct role access denial, self-promotion denial and suspended-account denial against actual DB.
5. Replace synthetic datasets and local React state in public pages and **all** Reader, Author and Admin screens with live data and mutations. Current UI is not yet connected to the new APIs.
6. Implement secure storage uploads, publication scheduler/cron, notifications, moderation actions, and Admin settings persisted to DB.
7. Add realistic integration/security/load/browser tests, persistent CI and an npm dependency lockfile. Original repository has no lockfile.
8. Resolve all security-advisor findings and verify mobile/desktop Light/Dark without regressions. Release only after end-to-end tests pass.

Last reviewed: 2026-11-28 (Asia/Manila)
Branch: `feature/secure-auth-backend-20261128`
Production status: **frontend preview only; backend NOT deployed**

## Verified in repository

- Next.js App Router public/guest frontend, Reader, Creator and Admin preview pages.
- Previous login/register/forgot/reset/author forms were UI-only and did not send authentication requests.
- Series, chapters, dashboard metrics, comments and ratings are currently largely sample/in-memory preview data.
- Existing Vercel Yomikura project has no Supabase environment variables.
- Connected Supabase organization contains an unrelated project; it must not be repurposed without permission.

## Implemented on this branch (not yet deployed)

- `@supabase/ssr` browser/server helpers using publishable keys.
- Next.js proxy guard for workspace routes, verifying JWT claims and querying DB-backed role/status.
- Login, Reader signup, email confirmation, password reset, Google OAuth initiation, logout.
- Auth callback with same-origin redirect restrictions; server `/api/auth/me` identity endpoint.
- Creator application REST route with authenticated Reader checks and input validation.
- DB migration for profiles, author applications, audit logs, signup trigger and strict RLS.
- Operator-only Admin account provisioner with database role verification.
- New public accounts always receive Reader role in a database trigger; client-provided role is ignored.
- Client users cannot update role/status columns by API grants.

## Blocking decisions and dependencies

1. **Supabase organization selection.** User must explicitly identify where to create the separate Yomikura project. Do not use the unrelated project.
2. Create a separate Supabase project in `ap-southeast-1` (Singapore) or another explicitly chosen region. Agree to any nonzero quote before provisioning.
3. Apply migration and run security advisors. Verify profiles are created by Auth signup trigger.
4. Configure Supabase Auth Site URL, allowed redirect URLs, and email confirmation/recovery templates.
5. Configure Vercel `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` without putting values in source code. A secret Admin/service credential is needed only for operator-only provisioning; never expose it client-side.
6. Run real E2E tests for signup, login, session refresh, logout, password recovery, role isolation, direct URL denial and suspended account denial.
7. Review whether Google OAuth is authorized/desired; OAuth provider credentials are not set up.
8. Create operational publishing, reader-library persistence, author content, scheduling, comments, ratings, moderation, admin analytics and audit APIs. These remain sample data today.
9. Add a committed and reproducible dependency lockfile; original repository contains no npm/yarn/pnpm lockfile. Version pins for Supabase are already recorded in package.json.
10. Final security, abuse/rate-limit, email-deliverability and production monitoring before public launch.

## Permission model

- Guest: unauthenticated, public pages only.
- Reader: public signup; database trigger assigns `reader`.
- Author: approved reader; Admin approval through privileged server/database logic still pending.
- Admin: provision ONLY by a trusted database operator using the Auth Admin API + database role update. Never offer Admin signup or role selection.
- Roles and suspension must be checked server-side and backed by RLS; UI checks are insufficient.

## Quality gates

- Build/typecheck of the current branch via Vercel preview: check actual deployment status before merging.
- Migration: not yet applied, no SQL verification available before project selection.
- Auth/live API functional tests: blocked until project and runtime env exist.
- Production backend: **not operational**.

Do not merge as a production-ready auth release until the integration and E2E tests pass.
