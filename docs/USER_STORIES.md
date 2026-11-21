# YOMIKURA 読み蔵 — User Stories

**Version:** 1.0 · **Status:** Proposed, not implemented · **Updated:** 2026-11-21

## Roles

- **Guest:** Unauthenticated visitor. Public browse and reading; no account-synced history.
- **Reader:** Registered user. Personal library, reading history/progress, comments and ratings.
- **Author:** Approved publishing role, with Reader privileges; edit only own drafts and works.
- **Admin:** Site-wide roles, publication review, settings, moderation and audit.

## Access Matrix

| Capability | Guest | Reader | Author | Admin |
| --- | :---: | :---: | :---: | :---: |
| Browse and read public content | Yes | Yes | Yes | Yes |
| View community discussion and ratings | Yes | Yes | Yes | Yes |
| Persist personal library/history | No | Yes | Yes | Yes |
| Comment, rate and report | No | Yes | Yes | Yes |
| Edit own manga and submit chapters | No | No | Yes | Yes |
| Review/reject submissions and manage site | No | No | No | Yes |

## Guest — Functional Stories

- **US-G01:** As a Guest, I can browse featured, latest, and popular titles. **AC:** Public entries load without authentication; mobile and desktop layouts work.
- **US-G02:** As a Guest, I can search by title and filter by genre, status and format. **AC:** Filters may combine and reset; empty results state is clear.
- **US-G03:** As a Guest, I can view details and public chapters. **AC:** Metadata, synopsis, authorship, reading direction, chapter list, and publication status are visible.
- **US-G04:** As a Guest, I can read manga or novels without signing in. **AC:** Public reading routes do not redirect to login; unpublished content is not exposed.
- **US-G05:** As a Guest, I can view comments and ratings, but posting requires login. **AC:** Safe login prompt for protected actions, never a silent failure.

## Registered Reader — Functional Stories

- **US-R01:** As a Reader, I can register, sign in, and sign out. **AC:** Authentication is verified server-side and sessions are protected.
- **US-R02:** As a Reader, I can save a title to my library. **AC:** Favorites persist across devices and cannot be read or edited by another account.
- **US-R03:** As a Reader, I can resume reading at the last chapter and page/position. **AC:** Progress is saved with reasonable throttling and restored after login.
- **US-R04:** As a Reader, I can see recent and completed titles. **AC:** History is ordered by last-read timestamp; only my history is visible.
- **US-R05:** As a Reader, I can use manga reading controls. **AC:** RTL, LTR and vertical modes work with touch and keyboard where appropriate.
- **US-R06:** As a Reader, I can adjust reading and theme preferences. **AC:** Washi Light/Sumi Dark and reader defaults can be changed without interrupting reading.
- **US-R07:** As a Reader, I can comment on chapters and series. **AC:** Content is validated and rate-limited; moderation and reporting are supported.
- **US-R08:** As a Reader, I can rate a title. **AC:** Only one active rating per user per title; updates change aggregate correctly.
- **US-R09:** As a Reader, I can receive updates for followed titles. **AC:** Alerts do not disclose others' data; notification controls available.

## Author — Functional Stories

- **US-A01:** As a Reader, I can apply to become an Author. **AC:** Approval is required; client-side role changes cannot grant publishing rights.
- **US-A02:** As an Author, I can create a draft title with cover, metadata, synopsis and genres. **AC:** Validation and media restrictions enforced.
- **US-A03:** As an Author, I can upload chapters and reorder pages. **AC:** Only my assigned series may be edited; no unsafe file types.
- **US-A04:** As an Author, I can submit work for publication review. **AC:** Draft → pending → approved/rejected status is recorded and visible.
- **US-A05:** As an Author, I can view feedback and correct rejected submissions. **AC:** Review notes remain associated with the submission.

## Admin — Functional Stories

- **US-M01:** As an Admin, I can manage users and assign allowed roles. **AC:** All role changes are server-authorized and audit-logged.
- **US-M02:** As an Admin, I can approve or reject author requests. **AC:** No author privileges until approved.
- **US-M03:** As an Admin, I can review and publish authorized manga/chapters. **AC:** Only approved content is public, with publication timestamps.
- **US-M04:** As an Admin, I can moderate comments and reports. **AC:** Content status changes are logged; deleted material is handled consistently.
- **US-M05:** As an Admin, I can manage site taxonomy, content policy and settings. **AC:** Protected operations are unavailable to lower roles.

## Quality and Nonfunctional Stories

- **US-Q01:** Accessible keyboard navigation, contrast and descriptive labels.
- **US-Q02:** Reduced-motion respects OS preference; no distracting chapter overlays.
- **US-Q03:** Fast catalog and image readers, with pagination, caching and preloading.
- **US-Q04:** Private tokens stay out of the repository; storage permissions and RLS are tested.
- **US-Q05:** Responsive layouts from narrow phones to widescreen desktop.
- **US-Q06:** Only owned/licensed manga or novel content is published.

## Acceptance Workflow

Each story moves: **Proposed → Designed → Implemented → Tested → Approved**. Do not mark a story complete based on a UI mockup or unchecked code alone.
