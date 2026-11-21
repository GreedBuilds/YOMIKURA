# Third-party Notices

## Sakuga VFX

Source: https://github.com/finktheartist/sakuga-vfx  
Copyright (c) 2026 Justin Finkelman  
License: MIT (copy included at `public/sakuga-vfx/LICENSE`)

YOMIKURA incorporates the original upstream `button/button.js`, `checkbox/checkbox.js`, `input/input.js`, `tabs/tabs.js`, `rating/rating.js`, and `toast/toast.js` as locally vendored custom elements in `public/sakuga-vfx/`. The original animation core, artwork paths, and license attribution are retained. React wrappers synchronize browser events and app state without claiming these effects are independently authored.

Read the upstream implementation and docs before changing or adding further components. The rating showcase is not connected to a database and the theme uses the official compact button control; the much heavier animated toggle is not bundled. The project honors `prefers-reduced-motion` and overrides the provided `--sk-*` color variables for the two theme variants.

## YOMIKURA Concept Artwork

The `public/art/auth-washi.webp` and `public/art/auth-sumi.webp` illustrations originate from YOMIKURA design mockups. The `public/art/yomikura-hero-dark.webp` and `yomikura-hero-light.webp` illustrations were independently generated without embedded UI. The `yomikura-covers-dark.webp` and `yomikura-covers-light.webp` sprites contain illustration-only portions of YOMIKURA-generated concept artwork, with printed ranks, borders, and mockup controls excluded. They are design references, not real titles or licensed third-party manga.

## Other References

KomaEngine, Manga Viewer, Tuon Manga, Komu, and Prattyush Manga Reader informed architecture and UX research. No third-party application code from those repositories is included in this implementation.

Any future reused code or third-party artwork requires a separate license and publishing-rights review.

### YOMIKURA Sakuga link/card adaptation

`src/components/sakuga-interaction-layer.tsx` adapts the original MIT-licensed Sakuga VFX ticks, lines, burst and kira motifs for semantic hyperlinks, genre tiles, manga cards and compact controls. These animations are project-specific adaptations, not official upstream Sakuga components. The original author's copyright and MIT license are retained above and in `public/sakuga-vfx/LICENSE`.
