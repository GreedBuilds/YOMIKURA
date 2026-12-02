# Admin design restoration — 2026-11-30

The active secure Admin Workspace had replaced the approved editorial components with generic panels. The approved UI is the visual baseline, not the old demo data.

- Dashboard now mounts the existing AdminDashboard and its real snapshot from the workspace endpoint. The same data drives the Analytics chart.
- Titles & Series and Chapters use live table/inspector adaptations with existing approved CSS, actual UUIDs and existing server review actions.
- Scheduling and Comments & Ratings reuse the approved calendar and rating visualization in read-only mode for actions without APIs. No fake covers or placeholder records in the live view.
- Homepage Manager and system pages use live record adapters; existing write capabilities are not expanded or simulated.
- Keep redesigned live Submissions, current secure shared navigation, role permissions, both theme palettes, Sakuga workspace adapter and reduced-motion handling.
- Do not mount legacy synthetic mockups in production. Backend connections for scheduler, homepage editing, user management, moderation, settings and file uploads require separate feature work. Visual fidelity and authenticated end-to-end testing must be recorded separately from build status.

Counts from limited workspace collections are not global totals. No database mutations are needed for this visual restoration.
