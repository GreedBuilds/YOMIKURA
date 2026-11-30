# Author Studio design restoration
2026-11-30. Active author-workspace previously mounted generic panels despite approved design assets.
- Restored editorial overview, spotlight, real metrics, story cards and actual workflow checklist using creator.css.
- My Stories retains real create, edit, submit, revise and public links, with original list styles, search and format filters.
- Chapter Studio uses original chapter layout CSS and live draft/review endpoints, not the old PDF-session mockup. File/PDF and manga page storage remain unconnected.
- Reader Feedback original cards, sorting, filtering and pagination now consume actual published ratings. No synthetic users or comments; chapter comments are unavailable until connected. Reader names are not supplied by current API; use a short reader identifier instead.
- Insights retains chart, rankings with original rank emblems, distribution and activity using real ratings. Views and unique readership are unavailable; no fabricated growth or engagement.
- Keep central theme palette, Sakuga interaction layer, profile settings, secure workspace switching, role guards. No database change.
- Visual comparison and authenticated functional testing remain separate from build checks.

## Approved illustrated sidebar card
Restored the Reader-style illustrated card above Sign out in Author Studio only, retaining the owner-approved wording. Reuses the existing light/dark Yomikura hero artwork and shared palette, with live HTML text rather than a rasterized screenshot. Decorative card is hidden on compact desktop rails and short desktop viewports, following the existing Reader layout rule, to prioritize navigation and Sign out. No new image generation or backend changes.
