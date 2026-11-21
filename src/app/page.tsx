import Link from "next/link";
import { ArrowRight, BookHeart, BookOpen, Feather, Sparkles } from "lucide-react";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";

const journeys = [
  { href: "/login", title: "Welcome back", label: "Login", icon: BookOpen, jp: "おかえりなさい" },
  { href: "/register", title: "Begin your story", label: "Register", icon: BookHeart, jp: "物語をはじめよう" },
  { href: "/forgot-password", title: "Find your way back", label: "Recover account", icon: Sparkles, jp: "もう一度" },
  { href: "/author/apply", title: "Create something new", label: "Author studio", icon: Feather, jp: "創作の世界へ" },
];

export default function Home() {
  return (
    <div className="site-page home-page">
      <SiteHeader />
      <main className="home-main">
        <div className="home-kicker"><span className="ink-star">✦</span> 読み蔵 ・ A NEW CHAPTER</div>
        <h1>Every story begins <em>somewhere.</em></h1>
        <p className="home-intro">A quiet corner for manga, light novels, and the people who love them. Step into the first chapter of YOMIKURA.</p>
        <div className="home-actions">
          <Link className="main-link" href="/register">Start your journey <ArrowRight size={19} /></Link>
          <Link className="quiet-link" href="/login">I already have an account</Link>
        </div>
        <div className="home-illustration" aria-hidden="true">
          <span className="home-moon" /><span className="home-mountain mountain-one" /><span className="home-mountain mountain-two" />
          <span className="floating-panel panel-one">読</span><span className="floating-panel panel-two">み</span><span className="floating-panel panel-three">蔵</span>
        </div>
        <section className="journey-section" aria-labelledby="journey-title">
          <div className="section-topline"><p>01 / AUTHENTICATION EXPERIENCE</p><h2 id="journey-title">Choose your next panel.</h2></div>
          <div className="journey-grid">
            {journeys.map(({ href, title, label, icon: Icon, jp }) => (
              <Link className="journey-card" href={href} key={href}>
                <span className="journey-icon"><Icon size={23}/></span>
                <span className="journey-jp" lang="ja">{jp}</span>
                <strong>{title}</strong>
                <span>{label} <ArrowRight size={16} /></span>
              </Link>
            ))}
          </div>
          <p className="home-stage-note">This is the authentication UI preview. Catalog, readers, and dashboards are planned for upcoming phases. Account services are not connected yet.</p>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
