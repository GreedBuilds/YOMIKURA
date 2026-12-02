# YOMIKURA — Mandatory motion and submissions design standard

Owner-approved requirement (2026-11-30): keep the existing anime-style Sakuga animation identity on all Reader, Author and Administrator UI changes, including both Washi Light and Sumi Dark. Do not silently replace it with generic static controls.

## Source and implementation
- Upstream: https://github.com/finktheartist/sakuga-vfx (MIT; see public/sakuga-vfx/LICENSE and docs/THIRD_PARTY_NOTICES.md).
- Vendored controls: public/sakuga-vfx/{button,checkbox,input,rating,tabs,toast,toggle}.js. Reuse the React bridges in src/components/sakuga-* and existing workspace adapter ReaderSakugaVFX. Retain native semantic controls where custom elements would introduce form, keyboard or state bugs.
- Uploaded ~15-second motion reference reviewed: anime toggle, confirm-button impact, checkbox burst, slider feedback, save toast, progress completion. Use the existing Sakuga motifs (ink wedges, speed lines, impact rings, glints) rather than generic animations. Do not invent fake progress or success. Show success only after server confirmation.
- Preserve global theme tokens, responsive layout, reduced-motion support, bounded effect lifetime and pointer-event safety; avoid duplicate canvases, artificial loading delays and global overlays covering content.
- For each UI change, review hover, click, keyboard, input, transition, pending and success/error states; check both themes and mobile. Record actual verification separately from intended behavior.

## Approved Submissions implementation
- Live AdminWorkspace renders LiveSubmissions, not the legacy synthetic catalog-preview AdminSubmissions.
- Four live queue counts, category and status filters, real application bio/statement/portfolio, explicit approval/rejection confirmation, and designed empty states.
- Use the actual workspace API and existing review endpoints; never create synthetic submissions. Counts currently cover the bounded workspace API result (100 applications/stories, 200 chapters); no claim of global totals.
- Existing shared shell, theme toggle, and licensed artwork retained. Sample file upload is a separate unfinished feature.
