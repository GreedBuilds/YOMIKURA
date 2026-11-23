import Link from "next/link";
import { BookOpenText } from "lucide-react";

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div><BookOpenText size={19} /><span>YOMIKURA <span lang="ja">読み蔵</span></span></div>
      <p>Read. Imagine. Belong. <span lang="ja">物語の先へ。</span></p>
      <div className="footer-links">
        <Link href="/explore">Explore</Link>
        <Link href="/author/apply">Become an Author</Link>
        <a href="https://github.com/GreedBuilds/YOMIKURA" target="_blank" rel="noopener noreferrer">GitHub</a>
      </div>
      <small>Design preview · Original works only</small>
    </footer>
  );
}
