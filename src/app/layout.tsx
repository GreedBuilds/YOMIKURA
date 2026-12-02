import type { Metadata } from "next";
import Script from "next/script";
import { AccountProvider } from "@/lib/auth/use-account";
import { readAccount } from "@/lib/auth/read-account";
import { ThemeProvider } from "@/components/theme-provider";
import "@/app/globals.css";
import "@/app/sakuga-interaction-guard.css";
import "@/app/sakuga-interaction-layer.css";
import "@/app/auth-layout-qa.css";
import "@/app/auth-story-spread.css";
import "@/app/brand-identity.css";
import "@/app/shared-theme-colors.css";
import "@/app/sakuga-theme-toggle.css";
import "@/app/login-shortcut.css";
import "@/app/mobile-public.css";
import "@/app/auth-session.css";
import "@/app/live-motion.css";
import { SakugaInteractionLayer } from "@/components/sakuga-interaction-layer";

export const metadata: Metadata = {
  title: { default: "YOMIKURA 読み蔵", template: "%s | YOMIKURA 読み蔵" },
  description: "A Japanese-inspired manga and light novel reading platform.",
  robots: { index: false, follow: false },
  icons: {
    icon: [
      { url: "/art/yomikura-favicon-zoom-16.png", type: "image/png", sizes: "16x16" },
      { url: "/art/yomikura-favicon-zoom-32.png", type: "image/png", sizes: "32x32" },
    ],
    shortcut: "/art/yomikura-favicon-zoom-32.png",
  },
};

export const dynamic = "force-dynamic";
export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const accountResult = await readAccount();
  return (
    <html lang="en" suppressHydrationWarning>
      <body>
        <AccountProvider initial={accountResult}><ThemeProvider><SakugaInteractionLayer/>{children}</ThemeProvider></AccountProvider>
        {/* Original MIT-licensed Sakuga VFX controls, vendored locally. */}
        <Script src="/sakuga-vfx/button.js" strategy="afterInteractive" />
        <Script src="/sakuga-vfx/checkbox.js" strategy="afterInteractive" />
        <Script src="/sakuga-vfx/toggle.js" strategy="afterInteractive" />
        <Script src="/sakuga-vfx/input.js" strategy="afterInteractive" />
        <Script src="/sakuga-vfx/tabs.js" strategy="afterInteractive" />
        <Script src="/sakuga-vfx/rating.js" strategy="lazyOnload" />
        <Script src="/sakuga-vfx/toast.js" strategy="lazyOnload" />
      </body>
    </html>
  );
}
