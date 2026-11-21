# Browser-based QA — GitHub Codespaces

**Purpose:** Test the work-in-progress YOMIKURA UI from a web browser without installing Git, Node.js, or npm on your local computer.

## Open the QA environment

1. From the [YOMIKURA development branch](https://github.com/GreedBuilds/YOMIKURA/tree/development), select **Code → Codespaces → Create codespace on development**.
2. On first launch, GitHub Codespaces builds its environment and `postCreateCommand` installs npm dependencies inside the cloud container.
3. Opening the browser editor automatically starts `npm run dev -- --hostname 0.0.0.0`. Port **3000** should open in an embedded preview.
4. If the preview does not open automatically, select the **Ports** tab in the browser editor, locate **3000**, and choose **Open in Browser**.
5. Inspect the pages below; record issues with viewport width, behavior, expected behavior, and screenshots.

## Pages to QA

- `/` — UI preview
- `/login` — Login
- `/register` — Registration
- `/forgot-password` — Password recovery
- `/verify-email` — Email verification
- `/reset-password` — Password reset
- `/author/apply` — Author application

## Test checklist

- [ ] Light and dark themes render legibly and persist where intended.
- [ ] The navigation links open the intended route.
- [ ] Animations reflect the Sakuga VFX interactions without obstructing form inputs.
- [ ] Reduced-motion settings are respected.
- [ ] All screens work on narrow mobile, tablet, and desktop widths.
- [ ] Keyboard focus, labels and error text are visible.
- [ ] No unintended horizontal scrolling, clipped text or button overlap.
- [ ] UI-only forms do not claim successful authentication or email delivery.

## Scope and caveats

- This is **UI-only QA**. Login, Google OAuth, email delivery, password reset, and author approval are not wired to production services.
- Do not use real passwords, personal information, or private user data in test forms.
- Codespaces is a **temporary development preview**, not a persistent public website or a production deployment.
- Port 3000 defaults to **private**, so the viewer must be signed in to the authorized GitHub account.
- Codespaces consumes the GitHub account's compute and storage allowance. The environment is stopped when idle; usage and potential charges depend on the account's settings.
- Do not enable production hosting or merge to `main` to run QA.

## Rebuild Container notice and duplicate port 3001

A **Rebuild Container** notification may appear when `.devcontainer/devcontainer.json` changes on GitHub and the existing Codespace has not applied the new configuration. This is **not** proof that the application is broken. The latest `development` configuration uses `scripts/ensure-dev-server.sh` during `postAttachCommand` to prevent repeatedly starting the Next.js server.

**Inspect local changes before rebuilding.** GitHub Codespaces may have Next.js-generated modifications (`next-env.d.ts`, `tsconfig.json`), a locally generated `package-lock.json`, and Graphify agent skill files. These are not necessarily errors. Never reset, delete, or discard them blindly.

- The app's intended URL is the **private port 3000** browser preview.
- If port 3001 appears, an extra dev server was probably started when port 3000 was already occupied.
- A browser session on an existing Codespace may not pick up changed `postAttachCommand` behavior until its dev-container environment is rebuilt.
- Save important working files first. Rebuild from VS Code's **Codespaces: Rebuild Container** only when ready to adopt the changed container configuration; GitHub documents how it preserves the workspace but rebuilds container layers.
- If the Next.js preview is already working, rebuilding is **not required to keep testing the current UI**.
- Do not attempt to fix this with `git reset --hard`, `git clean -fd`, deleting the Codespace, or forcing a merge into `main`.

Graphify is optional developer tooling. A failed Graphify install should not prevent the normal Next.js development UI from starting; rerun `bash scripts/setup-graphify.sh` later if needed.
