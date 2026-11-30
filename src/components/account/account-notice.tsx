"use client";
import Link from "next/link";
import {CatalogHeader,CatalogFooter} from "@/components/catalog-navigation";
import "@/app/home-experience.css";
import "@/app/qa-readability.css";
import "@/app/qa-clean-art-and-sakuga.css";
import "@/app/qa-header-carousel.css";
import "@/app/qa-sakuga-hero-nav.css";
import "@/app/qa-interaction-coverage.css";
import "@/app/account-page.css";
export function AccountNotice({title,detail,retry}:{title:string;detail:string;retry?:string}){
 return <div className="ym-home ym-account-page"><CatalogHeader hideSearch/><main className="ym-account-main live-area-enter"><section className="ym-account-panel"><h1>{title}</h1><p>{detail}</p><div className="ym-account-actions">{retry&&<Link href={retry} className="ym-btn ym-btn-primary">Try again</Link>}<Link href={retry?"/":"/account"} className="ym-btn ym-btn-secondary">{retry?"Return to Yomikura":"My Account"}</Link></div></section></main><CatalogFooter/></div>
}
