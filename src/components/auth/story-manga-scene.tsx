/**
 * YOMIKURA authentication manga-spread scenery.
 *
 * Uses the original YOMIKURA hero paintings already bundled in public/art,
 * cropped to show only the moonlit landscape and Japanese architecture.
 * Keeping the existing portrait as a separate top layer prevents the "two
 * different characters" problem and avoids a vector/poster-looking scene.
 *
 * The artwork is purely decorative and switches with the site's theme.
 */
export function StoryMangaScene() {
  return <div className="story-spread-scene" aria-hidden="true" />;
}
