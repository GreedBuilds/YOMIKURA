/**
 * Original YOMIKURA scene artwork for the authentication manga spread.
 * Entirely decorative; the existing manga-reader illustration remains
 * separate and fully visible. No third-party artwork or runtime dependency.
 */
export function StoryMangaScene() {
  return (
    <div className="story-spread-scene" aria-hidden="true">
      <svg className="story-scene-svg" viewBox="0 0 440 540" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="ymSceneSky" x1="0" y1="0" x2=".8" y2="1">
            <stop offset="0" stopColor="var(--scene-sky-light)" />
            <stop offset=".52" stopColor="var(--scene-sky)" />
            <stop offset="1" stopColor="var(--scene-ink-deep)" />
          </linearGradient>
          <radialGradient id="ymSceneMoonGlow">
            <stop offset="0" stopColor="var(--scene-moon)" stopOpacity=".67"/>
            <stop offset=".52" stopColor="var(--scene-moon)" stopOpacity=".18"/>
            <stop offset="1" stopColor="var(--scene-moon)" stopOpacity="0"/>
          </radialGradient>
          <pattern id="ymSceneTone" x="0" y="0" width="9" height="9" patternUnits="userSpaceOnUse">
            <circle cx="1.2" cy="1.2" r="1" fill="var(--scene-moon)" opacity=".25"/>
          </pattern>
          <g id="ymSakuraBloom">
            <ellipse cx="0" cy="-8" rx="5" ry="9" fill="var(--scene-blossom)" transform="rotate(0)"/>
            <ellipse cx="0" cy="-8" rx="5" ry="9" fill="var(--scene-blossom)" transform="rotate(72)"/>
            <ellipse cx="0" cy="-8" rx="5" ry="9" fill="var(--scene-blossom)" transform="rotate(144)"/>
            <ellipse cx="0" cy="-8" rx="5" ry="9" fill="var(--scene-blossom)" transform="rotate(216)"/>
            <ellipse cx="0" cy="-8" rx="5" ry="9" fill="var(--scene-blossom)" transform="rotate(288)"/>
            <circle r="2.6" fill="var(--scene-moon)"/>
          </g>
        </defs>
        <rect width="440" height="540" fill="url(#ymSceneSky)"/>
        <path d="M0 0H440V540H0Z" fill="url(#ymSceneTone)" opacity=".2"/>
        <circle cx="287" cy="139" r="151" fill="url(#ymSceneMoonGlow)"/>
        <circle cx="289" cy="136" r="78" fill="var(--scene-moon)" opacity=".75"/>
        <circle cx="289" cy="136" r="88" fill="none" stroke="var(--scene-blossom)" strokeOpacity=".48" strokeWidth="1.4"/>
        <path d="M243 102Q265 91 275 101M293 175Q313 168 332 173M309 108Q321 115 336 113"
          stroke="var(--scene-sky)" strokeWidth="3" fill="none" opacity=".25"/>
        <g stroke="var(--scene-moon)" opacity=".5" strokeWidth="1.8" fill="none" strokeLinecap="round">
          <path d="M51 63l7 0m-3-4v8M381 36l9 0m-4.5-4v8M87 187l9 0m-4.5-4v8M180 50l8 0m-4-4v8"/>
          <path d="M407 195l8 0m-4-4v8M37 258l9 0m-4.5-4v8"/>
        </g>
        <g fill="var(--scene-moon)" opacity=".68">
          <circle cx="133" cy="101" r="2"/><circle cx="370" cy="108" r="1.8"/>
          <circle cx="209" cy="214" r="1.5"/><circle cx="49" cy="141" r="1.2"/>
          <circle cx="394" cy="267" r="1.5"/>
        </g>
        <path d="M0 305Q65 249 128 293Q199 233 269 290Q352 235 440 304V540H0Z"
          fill="var(--scene-mountain)" opacity=".48"/>
        <path d="M0 356Q92 302 170 345Q257 277 341 349Q384 316 440 349V540H0Z"
          fill="var(--scene-sky-light)" opacity=".32"/>
        <g transform="translate(13 35)" stroke="var(--scene-outline)" strokeWidth="3" strokeLinejoin="round">
          {/* Backlit castle silhouette and pagoda roofs. */}
          <path d="M170 439V308H311V439Z" fill="var(--scene-ink-deep)"/>
          <path d="M182 308V262H299V308Z" fill="var(--scene-ink-deep)"/>
          <path d="M195 267V218H286V267Z" fill="var(--scene-ink-deep)"/>
          <path d="M214 222V180H267V222Z" fill="var(--scene-ink-deep)"/>
          <path d="M239 167V142" fill="none" stroke="var(--scene-outline)" strokeWidth="3"/>
          <path d="M173 221H305L241 185Z" fill="var(--scene-roof)" strokeWidth="4"/>
          <path d="M192 185Q240 205 289 185L268 216H215Z" fill="var(--scene-roof)" strokeWidth="0"/>
          <path d="M145 270H334L242 226Z" fill="var(--scene-roof)" strokeWidth="4"/>
          <path d="M163 233Q240 261 317 233" fill="none" strokeWidth="2"/>
          <path d="M105 319H376L239 275Z" fill="var(--scene-roof)" strokeWidth="4"/>
          <path d="M135 286Q240 313 346 286" fill="none" strokeWidth="2.6"/>
          <path d="M133 374H352L241 330Z" fill="var(--scene-roof)" strokeWidth="3"/>
          <path d="M165 344Q242 363 326 344" fill="none" strokeWidth="2"/>
          <path d="M183 435V383H298V435Z" fill="var(--scene-roof)" strokeWidth="2"/>
          <g fill="var(--scene-windows)" strokeWidth="1.4">
            <rect x="225" y="192" width="26" height="18" rx="2"/>
            <rect x="200" y="238" width="19" height="18" rx="2"/>
            <rect x="237" y="238" width="19" height="18" rx="2"/>
            <rect x="272" y="238" width="18" height="18" rx="2"/>
            <rect x="181" y="289" width="21" height="18" rx="2"/>
            <rect x="223" y="289" width="30" height="18" rx="2"/>
            <rect x="274" y="289" width="21" height="18" rx="2"/>
            <rect x="208" y="337" width="18" height="19" rx="2"/>
            <rect x="251" y="337" width="18" height="19" rx="2"/>
          </g>
          <path d="M221 435V394Q241 372 263 394V435" fill="var(--scene-mountain)" strokeWidth="2"/>
        </g>
        <path d="M-10 486Q64 444 125 481Q188 461 259 491Q339 443 460 467V550H-10Z"
          fill="var(--scene-ink-deep)" opacity=".81"/>
        <path d="M-12 505Q76 479 148 517Q254 482 334 517Q390 487 457 499"
          fill="none" stroke="var(--scene-outline)" strokeOpacity=".48" strokeWidth="2"/>
        {/* Inked cherry branches frame the sky, with small five-petal blossoms. */}
        <g stroke="var(--scene-branch)" strokeWidth="7" strokeLinecap="round" fill="none">
          <path d="M440 15Q398 52 382 85T316 141"/>
          <path d="M416 57Q408 128 354 188"/>
          <path d="M382 85Q378 111 348 118"/>
          <path d="M440 282Q396 300 362 341T290 392"/>
          <path d="M384 320Q378 277 332 260"/>
          <path d="M364 342Q349 356 344 376"/>
        </g>
        <g opacity=".96">
          <use href="#ymSakuraBloom" transform="translate(394 77) scale(1.22)"/>
          <use href="#ymSakuraBloom" transform="translate(376 101) scale(.76)"/>
          <use href="#ymSakuraBloom" transform="translate(339 134) scale(1.12)"/>
          <use href="#ymSakuraBloom" transform="translate(363 173) scale(.88)"/>
          <use href="#ymSakuraBloom" transform="translate(414 48) scale(.72)"/>
          <use href="#ymSakuraBloom" transform="translate(408 302) scale(1.1)"/>
          <use href="#ymSakuraBloom" transform="translate(364 338) scale(.85)"/>
          <use href="#ymSakuraBloom" transform="translate(333 374) scale(1.16)"/>
          <use href="#ymSakuraBloom" transform="translate(344 271) scale(.71)"/>
          <use href="#ymSakuraBloom" transform="translate(292 394) scale(.67)"/>
        </g>
        <g fill="var(--scene-blossom)" opacity=".78">
          <ellipse cx="108" cy="96" rx="3" ry="7" transform="rotate(-37 108 96)"/>
          <ellipse cx="180" cy="161" rx="2.7" ry="6" transform="rotate(28 180 161)"/>
          <ellipse cx="67" cy="282" rx="3.5" ry="8" transform="rotate(15 67 282)"/>
          <ellipse cx="293" cy="227" rx="3" ry="7" transform="rotate(-25 293 227)"/>
          <ellipse cx="157" cy="398" rx="3" ry="7" transform="rotate(31 157 398)"/>
        </g>
        {/* Restrained paper-frame accents. */}
        <path d="M20 48V20H75M365 518H418V465" stroke="var(--scene-blossom)" strokeWidth="2"
          fill="none" strokeOpacity=".55"/>
      </svg>
      <span className="story-scene-edition">読み蔵 <small>CHAPTER ONE</small></span>
      <span className="story-scene-label" lang="ja">月と桜の物語</span>
    </div>
  );
}
