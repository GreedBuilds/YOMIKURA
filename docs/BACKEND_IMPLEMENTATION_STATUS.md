# Yomikura Backend Implementation Status

## November 29, 2026 — verified workflow and dashboard integration

- Reconciled all three original migration filenames with live history in commit dae2f283; SQL matched the applied migration contents exactly.
- Applied `20261129114609_authorized_workflow_rpc` and committed the migration and five revised routes in 4ec3bcdca679d817e925b8b167ac50af3ade42cb. The five endpoints now use the caller's authenticated identity and a narrowly scoped private database function behind a public SECURITY INVOKER wrapper. Application approval and content-review audit writes are atomic. This removes the server secret dependency for those five actions; operator provisioning remains separate.
- Live PostgreSQL transaction tests passed for application approval, story and chapter submission, story and chapter review, unauthorized review denial, cross-owner submission denial, duplicate approval denial, author self-publication denial, suspension enforcement and audit presence. Test fixtures were rolled back; subsequent query verified no QA workflow accounts or story remained and anon cannot execute the RPC.
- Applied `20261129114816_admin_dashboard_snapshot` and committed the dashboard API and UI integration in 50b320fb66a6dd61f373da68b6accbf440fbb90b. Dashboard now reads actual counts, recent reading-progress records (not sessions), chapter submissions, schedules, rated stories and audit activity. No fabricated sample metrics in the dashboard component. A transactional test verified an Admin receives the expected aggregate response, a Reader is denied, and anon has no EXECUTE privilege. Latest security advisor returned zero findings.
- Vercel preview deployment `dpl_ADpWfdW4CgCzUM8hhAXV3x4pdMUX` READY for exact runtime commit 50b320fb66a6dd61f373da68b6accbf440fbb90b, URL https://yomikura-eb1yasgxd-abaradoaj-2572.vercel.app. Public /api/catalog returned the expected JSON shape. Fetches of protected APIs returned HTTP 401 through the deployment-protection fetch helper; these are not authenticated app E2E tests and must not be reported as successful role tests. No production deployment or main merge.
- Still required: real browser signup/email confirmation/login/recovery/logout tests, authenticated API calls for each role, operational UI integration beyond the Admin dashboard (especially author chapter/PDF storage, reader library/progress/content, admin review queues and management screens), publication worker, feedback/analytics/moderation/settings persistence, lockfile/CI, full regression and production configuration. No public launch before validation.

## Live Supabase integration checkpoint — November 28, 2026

- **Connected project verified**: `Yomikura` (`ifdefxmtphmnwfzgawcg`), `ACTIVE_HEALTHY`, in separate organization `yomikura-production`. This is **not** `gabayiskolar-dev`.
- **Migrations applied and verified** in order: `identity_foundation` (`20261128113742`), `content_workflows` (`20261128113807`), `atomic_workflow_transitions` (`20261128113825`). The first migration required a GitHub SQL fix: replace malformed `DO  block with a direct REVOKE against the verified Supabase RLS helper; first failed attempt created **no tables/migration history**.
- **Tables**: 15 public tables created, all with RLS enabled. **Policies**: 40 in `public`. Supabase **security advisors**: 0 findings. Performance advisors: 15 unindexed FKs and 14 as-yet-unused indexes; address useful FK indexes before significant data volumes.
- **Live security test**: inserted a temporary QA user with user_metadata claiming `admin`. Auth trigger created DB profile with `reader` and `active`; authenticated roles cannot UPDATE `profiles.role` or `profiles.status`. Test account and cascade profile were deleted. Rechecked empty auth.users, profiles, series.
- **Vercel**: set `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` as encrypted preview-only environment variables for project `yomikura` (not production); no secret role key configured. Feature branch preview deployment `dpl_C2o2BEoje7UrU1stNZCqGfgmqkNL` was READY after initial migration-fix commit.
- **Remaining blockers**: live login/register/E2E flow testing, provider email Auth URL configuration, privileged server secret configuration, real data UI wiring, Admin/Author/Reader action coverage, storage, scheduling, monitoring, feature tests. DO NOT merge draft PR #2 or enable real public login in production until complete.


## New dedicated Yomikura Supabase project — November 28, 2026

- User supplied a screenshot confirming **new** Supabase project `Yomikura`, reference `ifdefxmtphmnwfzgawcg`, in organization `yomikura-production`, status **Healthy**, region **ap-northeast-2 (Seoul, South Korea)** (not Singapore). Screenshot showed no migrations yet. This project is in a **different Supabase account** from the Supabase connector account used earlier.
- The separately saved browser profile `Yomikura Supabase (dedicated account)` exists; profile shows a Google sign-in, but no Supabase signed-in-site confirmation. TinyFish browser run did not start because the browser automation service reported insufficient wallet credit. **No browser changes occurred.**
- Connected Supabase MCP still lists only old project `gabayiskolar-dev` (paused, INACTIVE). Direct `get_project` of new project `ifdefxmtphmnwfzgawcg` failed with **permission denied**. Never apply migrations to the old project.
- **Next prerequisite:** User must reconnect the ChatGPT Supabase plugin in Settings > Plugins using the **new Supabase account** that owns the Yomikura project, then re-run `list_projects` and confirm that `ifdefxmtphmnwfzgawcg` appears. Alternatively obtain authorized browser access through a supported, funded browser service. Do not ask user to paste private keys/passwords into chat.
- **Release remains blocked:** No database migrations have been applied; no Vercel environment keys configured; login/role/data APIs not live-tested. Continue on draft PR #2, not production, until SQL migration validation, security advisors, live auth/authorization tests and frontend integration are complete.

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
