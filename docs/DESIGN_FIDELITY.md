# YOMIKURA — Mockup Fidelity Contract

**Updated:** 2026-11-21  
**Status:** Implementation and visual QA in progress  
**Branch:** `development` only

## Design Authority

The approved ChatGPT-generated **Washi Light / Sumi Dark** manga UI mockups are the primary visual specification. The [Sakuga VFX gallery](https://sakuga-vfx.vercel.app/gallery/) is the primary interactive-motion reference. Do not silently replace the mockup layout with a generic Next.js landing template, admin theme, or floating-shapes hero.

## Visual Requirements

- **Brand:** YOMIKURA 読み蔵; Japanese-inspired serif headings and clear English supporting labels.
- **Palette:** warm washi paper, rose/lavender accents, plum ink and borders; dark counterpart uses sumi charcoal, muted pink glow and lavender trim.
- **Artwork:** generated manga illustration, sakura accents, screentone, manga panel borders, torii/temple motifs where they appear in reference. Never ship blank abstract placeholders in place of approved hero art.
- **Layout:** preserve page sections, content hierarchy, artwork placement, card proportions, hero, header, and footer as closely as possible.
- **Motion:** use actual MIT-licensed Sakuga VFX controls where appropriate (e.g. primary confirmation button); respect reduced motion and avoid animations over reading content.
- **Accessibility:** preserve headings, semantic labels, keyboard accessibility, contrast, and responsive reflow. Exact pixel duplication must not break usability on small screens.
- **Data integrity:** the mockups contain invented titles, ratings and counts. Label them as UI concept/demo data until a genuine backend exists.

## Screen Checklist

| Screen | Visual reference | Implementation state | Pending QA |
| --- | --- | --- | --- |
| Homepage, dark | Violet Blade homepage, 5 featured manga cards, manga panels | Hero/cards and sections implemented | Desktop / mobile screenshot comparison |
| Homepage, light | Sakura Archive homepage, 6 compact book cards | Hero/cards and sections implemented | Desktop / mobile screenshot comparison |
| Title details, dark | Moonlit Alchemist detail layout | Not implemented | Entire screen |
| Manga reader, dark | Violet Blade reader with chapter sidebar and double-page art | Not implemented | Entire screen |
| Reader library, dark | Continue Reading, history, bookmarks, favorites | Not implemented | Entire screen |
| Author studio, dark | Creator dashboard with analytics and owned titles | Not implemented | Entire screen |
| Admin moderation, dark | Review queue, users, reports and analytics | Not implemented | Entire screen |
| Login, both themes | Welcome Back panels and form | UI exists, copy/styling refined | Side-by-side visual audit |
| Register, both themes | Create Account with 4-point illustration sidebar | UI exists, copy/styling refined | Side-by-side visual audit |
| Password recovery / verification | Four-step Washi/Sumi flow board | UI screens exist | Flow, copy, visual audit |
| Author application | Full-width creator form and review sidebar | Basic form exists | Layout refinement |
| Narrow screens | Responsive adaptation of all above | CSS rules exist for current screens | Real-device/Chrome QA |

## Assets and Licensing

The image files under `public/art/home-*.webp` are cropped from the original user-approved generated concept screenshots, not scraped or unlicensed manga pages. They are **design placeholders** until we create individual production illustrations and cover images.

The Sakuga VFX button/checkbox implementations are vendored under `public/sakuga-vfx/` with their original MIT LICENSE. Do not remove third-party copyright attribution.

## QA Acceptance

A screen is **approved** only after:

1. Rendered screenshot compared against approved reference at desktop width and at least one narrow mobile width.
2. Light/dark versions reviewed separately.
3. Typography, dimensions, artwork crops, contrast, whitespace, overflow, and interactions checked.
4. Keyboard interactions and reduced-motion behavior checked.
5. Any remaining mockup mismatch logged before claiming 'pixel-perfect'.

## Browser Preview

GitHub Codespaces can run the UI on port 3000. After GitHub changes to `development`, update the Codespace working tree:

```bash
git pull --ff-only origin development
```

Then refresh the private port 3000 browser preview. This is a prototype; account and database services are not connected.
