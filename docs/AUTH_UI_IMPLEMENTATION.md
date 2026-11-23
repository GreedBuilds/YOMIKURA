# YOMIKURA — Authentication UI Implementation

**Branch:** `development` · **Stage:** UI implementation / pre-alpha  
**Visual source:** Approved YOMIKURA authentication mockups  
**Primary effects reference:** [Sakuga VFX Gallery](https://sakuga-vfx.vercel.app/gallery/)

## Implemented UI Routes

| Route | Screen | Functionality |
| --- | --- | --- |
| `/` | Authentication-preview landing | Navigation to implemented screens |
| `/login` | Login | Email/password fields, password visibility, remember checkbox, Google UI |
| `/register` | Reader registration | Display name, email, password confirmation and basic validation |
| `/forgot-password` | Password-recovery request | Email form |
| `/verify-email` | Email verification | Verification-stage UI |
| `/reset-password` | Set new password | Password validation and matching |
| `/author/apply` | Creator application | Profile, bio, sample files UI, portfolio, statement, rights checkbox |

All forms intentionally show **UI-preview status** on submit. They do not claim success, send emails, create users, upload files or store passwords. Backend integration requires a configured Supabase project and tested server-side role controls. 

## Visual System

- **Washi Light:** soft washi paper, ink-colored text, restrained sakura/lavender accents
- **Sumi Dark:** plum-charcoal background, ink-lavender outlines, pale pink accent
- Manga panel framing, brush underline, subtle halftone, editorial type and Japanese labels
- Generated YOMIKURA illustration crops appear on the split-panel auth hero (original project design assets)
- Theme selection stored locally as an aesthetic preference only
- Reduced-motion handling; readable native form controls and clear focus states
- Mobile and desktop responsive layouts

## Real Sakuga VFX Integration

The original MIT-licensed files were copied **unmodified** from [finktheartist/sakuga-vfx](https://github.com/finktheartist/sakuga-vfx):

- `public/sakuga-vfx/button.js` — primary action impact effects (actual custom element)
- `public/sakuga-vfx/checkbox.js` — interactive login preference checkbox
- `public/sakuga-vfx/LICENSE` — upstream MIT license and attribution

They share one `window.SakugaFX` animation canvas. The original components switch their drawn effects off for `prefers-reduced-motion`. YOMIKURA overrides the `--sk-*` color variables through its theme tokens. A native interactive fallback appears until browser custom elements are defined.

**Implementation note:** Not every field should use a visual-effects component. Native validated text/password inputs are preferred for critical authentication UX. Sakuga effects emphasize actions and selected controls, without interfering with text entry.

## Acceptance Checklist

- [x] All requested authentication pages have actual React UI routes
- [x] Light/dark colors share one design token system
- [x] Original Sakuga component files vendored and licensed
- [x] Mobile layout breakpoints and reduced-motion styles authored
- [x] Client-side password matching validation authored
- [x] No false claims of successful authentication or publication
- [x] Dependency install, TypeScript, lint, and Next.js production build passed in GitHub Actions (2026-11-21)
- [ ] Browser screenshots reviewed against generated mockups
- [ ] Keyboard/screen-reader manual checks
- [ ] Supabase project connected and OAuth verified
- [ ] Password reset and email verification security tested
- [ ] Author applications persisted and role-checked server-side
- [ ] End-to-end tests with real authentication services

**Not done:** Catalog, manga reader, novel reader, library, dashboards, publishing backend, role enforcement, storage, deployment.
