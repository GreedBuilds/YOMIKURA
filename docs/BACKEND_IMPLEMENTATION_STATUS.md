# Yomikura Backend Implementation Status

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
