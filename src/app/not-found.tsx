import Link from "next/link";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";

export default function NotFound() {
  return <div className="site-page"><SiteHeader/><main className="simple-message"><span>四〇四</span><h1>This page slipped between panels.</h1><p>It may not exist yet in our story.</p><Link href="/">Return to Yomikura</Link></main><SiteFooter/></div>;
}
