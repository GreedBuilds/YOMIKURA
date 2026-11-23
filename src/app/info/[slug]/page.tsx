import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { InfoPreview } from "@/components/info/info-preview";
import "@/app/home-experience.css";
import "@/app/qa-readability.css";
import "@/app/qa-clean-art-and-sakuga.css";
import "@/app/qa-header-carousel.css";
import "@/app/qa-interaction-coverage.css";
import "../info-preview.css";

const sections = [
  {
    "slug": "our-story",
    "title": "Our Story",
    "jp": "私たちの物語",
    "eyebrow": "THE YOMIKURA STORY",
    "heading": "A reading space shaped by stories.",
    "body": "Yomikura is taking shape as a thoughtful home for manga and light novels, with an emphasis on discovery, readability, and Japanese-inspired editorial design.",
    "note": "The project story and official background will appear here when finalized."
  },
  {
    "slug": "platform-overview",
    "title": "Platform Overview",
    "jp": "プラットフォーム",
    "eyebrow": "THE READING EXPERIENCE",
    "heading": "Discover what Yomikura is becoming.",
    "body": "Discover the design direction for browsing titles, organizing a library, and reading manga or light novels in a calm, focused interface.",
    "note": "These experiences are design previews; live account and publishing services are not yet active."
  },
  {
    "slug": "general-inquiries",
    "title": "General Inquiries",
    "jp": "お問い合わせ",
    "eyebrow": "GET IN TOUCH",
    "heading": "An inquiry space is on its way.",
    "body": "This section will provide a dedicated place for questions and feedback about Yomikura.",
    "note": "No official contact form or public support address is available in this preview."
  },
  {
    "slug": "help-faq",
    "title": "Help & FAQ",
    "jp": "よくある質問",
    "eyebrow": "SUPPORT RESOURCES",
    "heading": "Guidance for the journey ahead.",
    "body": "Help articles and answers about reading, accounts, and planned features will be organized here.",
    "note": "Support procedures are being prepared. Current screens are UI/UX previews."
  },
  {
    "slug": "privacy-policy",
    "title": "Privacy Policy",
    "jp": "プライバシー",
    "eyebrow": "PRIVACY INFORMATION",
    "heading": "Privacy information is being prepared.",
    "body": "An official privacy policy will be published after the platform's data-handling practices and services have been established and reviewed.",
    "note": "This preview is not a privacy notice or a statement of live data-handling practices."
  },
  {
    "slug": "terms-of-service",
    "title": "Terms of Service",
    "jp": "利用規約",
    "eyebrow": "PLATFORM TERMS",
    "heading": "Terms will follow the finished platform.",
    "body": "Official terms of service will accompany the public platform once its services, rules, and responsibilities have been confirmed.",
    "note": "This preview is not a binding terms-of-service agreement."
  }
] as const;
type Section = (typeof sections)[number];

export function generateStaticParams() {
  return sections.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const section: Section | undefined = sections.find(item => item.slug === slug);
  return { title: section?.title ?? "Yomikura Information", robots: { index: false, follow: false } };
}

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const section: Section | undefined = sections.find(item => item.slug === slug);
  if (!section) notFound();
  return <InfoPreview section={section} />;
}
