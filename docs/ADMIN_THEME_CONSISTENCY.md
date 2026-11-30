# Admin theme consistency — 2026-11-30

Shared palette source of truth: src/app/shared-theme-colors.css. Washi Light and Sumi Dark are not independent Admin palettes.

The authenticated AdminWorkspace now imports live-admin-theme.css rather than the legacy preview's two light-only override sheets. It maps live components to the shared semantic tokens; only CTA text and semantic success/warning/danger/rank colors have mode-aware exceptions. Existing layout and effects are retained. Legacy design component CSS remains available, but its fixed colors must not take precedence in the live Admin workspace.

Scope: Dashboard, Analytics, Titles & Series, Chapters, Scheduling, Comments & Ratings, Homepage Manager, Submissions, Users, Moderation, Audit, Settings. Includes SVG rating chart labels/grid/markers, avatars, calendar dates, surfaces, text, buttons, selection, focus, status and scrollbars. Reader, Author, public pages and authentication are not modified.

For future changes: reuse --ym-theme-* or scoped --admin-* aliases. Do not introduce standalone palette colors or import legacy theme override sheets into the live console. Verify both themes at desktop and mobile using authenticated pages and computed contrast; a successful build is not visual approval.
