import {redirect} from "next/navigation";
import {readAccount} from "@/lib/auth/read-account";
import {readReaderData,type ReaderData} from "@/lib/reader/data";
import {ReaderWorkspace} from "./reader-workspace";
import "../role-preview.css";
import "../mobile-role.css";
import "./reader-live.css";
import "../live-workspace.css";
export default async function ReaderPage({searchParams}:{searchParams:Promise<{area?:string}>}){
 const result=await readAccount();
 if(result.kind==="guest")redirect("/login?next=/preview/reader");
 if(result.kind==="denied")redirect("/account-unavailable");
 if(result.kind==="unavailable")return <main style={{padding:32}}><h1>Reader Space unavailable</h1><p>We could not verify your session.</p><a href="/preview/reader">Try again</a></main>;
 if(result.account.role==="admin")redirect("/preview/admin");
 if(result.account.role==="reader"&&!result.account.onboardingChoice)redirect("/onboarding");
 const {area}=await searchParams;
 if(area==="library")redirect("/library");
 let data:ReaderData|null=null;
 try{data=await readReaderData(result.account.user.id);}catch{}
 return <ReaderWorkspace key={area||"home"} account={result.account} initial={data} initialArea={area==="history"||area==="reading"?area:"home"}/>;
}
