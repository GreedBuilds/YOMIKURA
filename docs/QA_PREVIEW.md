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
