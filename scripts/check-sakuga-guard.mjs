import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

// Source-level regression guard, not a substitute for browser visual QA.
const read = (file) => readFileSync(new URL(`../${file}`, import.meta.url), "utf8");
const layout = read("src/app/layout.tsx");
const page = read("src/app/page.tsx");
const catalogNavigation = read("src/components/catalog-navigation.tsx");
const catalogExperience = read("src/components/catalog-experience.tsx");
const globalGuard = read("src/app/sakuga-interaction-guard.css");
const homeGuard = read("src/app/qa-interaction-coverage.css");
const hero = read("src/app/qa-sakuga-hero-nav.css");
const auth = read("src/components/auth/auth-screen.tsx");
const authShell = read("src/components/auth/auth-shell.tsx");
const authLayout = read("src/app/auth-layout-qa.css");
const authArtwork = readFileSync(new URL("../public/art/auth-manga-single-spread.webp", import.meta.url));
const authSceneCss = read("src/app/auth-story-spread.css");
const experience = read("src/components/sakuga-experiences.tsx");
const sakugaLayer = read("src/components/sakuga-interaction-layer.tsx");
const sakugaSurfaceCss = read("src/app/sakuga-interaction-layer.css");

const checks = [
  ["global layer guard imported", () => assert.match(layout, /sakuga-interaction-guard\.css/)],
  ["home interaction coverage imported", () => assert.match(page, /qa-interaction-coverage\.css/)],
  ["upstream full-screen canvas put below headers", () => assert.match(globalGuard, /canvas\.sakuga-fx\s*\{[\s\S]*?z-index:\s*4\s*!important/)],
  ["homepage header above particles", () => assert.match(globalGuard, /\.ym-home \.ym-nav\s*\{[\s\S]*?z-index:\s*40\s*!important/)],
  ["auth header above particles", () => assert.match(globalGuard, /\.site-page \.site-header\s*\{[\s\S]*?z-index:\s*40\s*!important/)],
  ["search input has clipping shell", () => assert.match(globalGuard, /\.ym-home \.ym-search\s*\{[\s\S]*?overflow:\s*hidden\s*!important/)],
  ["hero arrows are native Sakuga secondary", () => assert.match(page, /ym-hero-arrow--prev[\s\S]*?SakugaAction type="button" variant="secondary"[\s\S]*?ym-hero-arrow--next[\s\S]*?SakugaAction type="button" variant="secondary"/)],
  ["hero dots inside banner", () => assert.match(page, /ym-hero-indicators/)],
  ["no rejected extra carousel strip", () => assert.doesNotMatch(page, /ym-featured-pagination"/)],
  ["responsive hero navigation lane", () => assert.match(hero, /@media \(max-width: 780px\)/)],
  ["category controls have bounded local effects", () => assert.match(homeGuard, /\.ym-category::before/)],
  ["nav/category/cards/footer and forms audited", () => assert.match(homeGuard, /\.ym-footer-col a/)],
  ["original Sakuga search/filter/rating used", () => {
    assert.match(catalogNavigation, /<SakugaSearch /);
    assert.match(page, /<SakugaFormatTabs /);
    assert.match(page, /<SakugaRatingDemo/);
  }],
  ["category filters never auto-scroll", () => {
    assert.doesNotMatch(page, /scrollIntoView/);
    assert.doesNotMatch(catalogExperience, /scrollIntoView/);
  }],
  ["main navigation has real URL routes", () => {
    for(const route of ["/", "/explore", "/library", "/latest", "/genres"])
      assert.ok(catalogNavigation.includes(`href:"${route}"`), `Missing route: ${route}`);
    assert.match(catalogNavigation, /usePathname/);
    assert.match(catalogNavigation, /aria-current/);
    assert.doesNotMatch(catalogNavigation, /href:"#/);
  }],
  ["original auth submit/remember controls used", () => {
    assert.match(auth, /<SakugaAction type="submit">/);
    assert.match(auth, /<SakugaCheckbox label="Remember me"/);
  }],
  ["Sakuga ink effects mounted globally and scoped to local controls", () => {
    assert.match(layout, /SakugaInteractionLayer/);
    assert.match(layout, /sakuga-interaction-layer\.css/);
    assert.match(sakugaLayer, /document\.addEventListener\("pointerover"/);
    assert.match(sakugaLayer, /document\.addEventListener\("pointerdown"/);
    assert.match(sakugaLayer, /document\.addEventListener\("focusin"/);
    assert.match(sakugaLayer, /prefers-reduced-motion/);
    assert.match(sakugaLayer, /\.sakuga-action-wrap/);
    assert.match(sakugaSurfaceCss, /pointer-events:none!important/);
  }],
  ["Sakuga surface modes on nav, genre cards, theme and catalog", () => {
    assert.match(page, /data-sakuga-ink="panel"/);
    assert.match(page, /data-sakuga-ink="card"/);
    assert.match(catalogNavigation, /data-sakuga-ink="tab"/);
    assert.match(catalogNavigation, /data-sakuga-ink="compact"/);
    assert.match(catalogExperience, /data-sakuga-ink="panel"/);
    assert.match(catalogExperience, /data-sakuga-ink="card"/);
  }],
  ["auth QA design overrides are loaded for all routes", () => {
    assert.match(layout, /auth-layout-qa\.css/);
    assert.match(authLayout, /\.auth-page--login \.story-pane-copy > h2\{display:block/);
    assert.match(authLayout, /\.auth-page--login \.story-pane-copy > p\{display:block/);
    assert.match(authLayout, /grid-template-columns:repeat\(2,minmax\(0,1fr\)\)/);
    assert.match(authLayout, /\.auth-page \.password-toggle/);
    assert.match(authLayout, /@media\(max-width:940px\)/);
    assert.match(authLayout, /@media\(max-width:620px\)/);
    assert.match(authShell, /href="\/explore" className="back-link"/);
    assert.match(authShell, /<CatalogFooter\s*\/>/);
    assert.doesNotMatch(authShell, /<SiteFooter\s*\/>/);
    assert.match(authShell, /ym-home ym-auth-footer-skin/);
    assert.match(authLayout, /\.auth-page \.auth-body\s*\{\s*max-width:\s*none/);
    assert.match(authLayout, /\.ym-home\.ym-auth-footer-skin/);
    assert.match(authLayout, /QA-027 — Remove the QA-026 decorative empty bands/);
    assert.match(authLayout, /\.auth-page \.auth-body\s*\{\s*padding-block:\s*0/);
    assert.doesNotMatch(authLayout, /padding-block:\s*clamp\(22px/);
    assert.doesNotMatch(authLayout, /border-top:\s*2px solid var\(--ym-line-strong\)/);

  }],
  ["QA-028 selected manga spread is one valid, uncropped image", () => {
    assert.ok(authShell.includes('import Image from "next/image";'));
    assert.ok(authShell.includes('src="/art/auth-manga-single-spread.webp"'));
    assert.ok(!authShell.includes('StoryMangaScene'));
    assert.ok(!authShell.includes('story-illustration'));
    assert.ok(!authShell.includes('art-halo'));
    assert.ok(!authShell.includes('art-caption'));
    assert.ok(layout.includes('auth-story-spread.css'));
    assert.ok(authSceneCss.includes('aspect-ratio: 627 / 422;'));
    assert.ok(authSceneCss.includes('object-fit: contain;'));
    assert.ok(authSceneCss.includes('@media (max-width: 940px)'));
    assert.ok(authSceneCss.includes('@media (max-width: 620px)'));
    assert.ok(!authSceneCss.includes('yomikura-hero-'));
    assert.ok(!authSceneCss.includes('auth-scenery-sakura'));
    assert.ok(!authSceneCss.includes('background-size: cover'));
    assert.equal(authArtwork.subarray(0, 4).toString('ascii'), 'RIFF');
    assert.equal(authArtwork.subarray(8, 12).toString('ascii'), 'WEBP');
    assert.equal(authArtwork.readUInt32LE(4) + 8, authArtwork.length);
  }],
  ["QA-029 one-line desktop heading with responsive fallback", () => {
    assert.ok(authShell.includes("<h2>Find a world <em>between the pages.</em></h2>"));
    assert.ok(authLayout.includes("QA-029 — One-line editorial heading"));
    assert.ok(authLayout.includes("@media (min-width: 1261px)"));
    assert.ok(authLayout.includes("white-space: nowrap;"));
    assert.ok(authLayout.includes("font-size: clamp(24px, 1.78vw, 33px);"));
  }],
  ["auth preview remains frontend-only", () => {
    assert.match(auth, /No account or password action has been sent/);
    assert.match(auth, /form onSubmit=\{submit\}/);
    assert.doesNotMatch(auth, /fetch\(|axios|supabase\.auth/);
  }],
  ["rating toast stays portal mounted", () => assert.match(experience, /createPortal\(/)],
];

for (const [label, check] of checks) {
  try { check(); console.log(`PASS ${label}`); }
  catch (error) { console.error(`FAIL ${label}: ${error.message}`); process.exitCode = 1; }
}
if (!process.exitCode) console.log(`Sakuga guard: ${checks.length} source checks passed.`);
