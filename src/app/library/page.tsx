import {redirect} from "next/navigation";
import {readAccount} from "@/lib/auth/read-account";
import {ReaderWorkspace} from "../preview/reader/reader-workspace";
import {readReaderData,type ReaderData} from "@/lib/reader/data";
import {AccountNotice} from "@/components/account/account-notice";
import "../preview/role-preview.css";
import "../preview/mobile-role.css";
import "../preview/reader/reader-live.css";
import "../preview/live-workspace.css";
export default async function LibraryPage(){
 const a=await readAccount();
 if(a.kind==="guest")redirect("/login?next=/library");
 if(a.kind==="denied")redirect("/account-unavailable");
 if(a.kind==="unavailable")return <AccountNotice title="Library unavailable" detail="Unable to verify your session. Please try again." retry="/library"/>;
 if(a.account.role==="admin")return <AccountNotice title="Personal library" detail="Personal reading libraries are available to Reader and Author accounts. Your administrator workspace remains separate."/>;
 if(a.account.role==="reader"&&!a.account.onboardingChoice)redirect("/onboarding");
 let data:ReaderData|null=null;
 try{data=await readReaderData(a.account.user.id);}catch{}
 return <ReaderWorkspace key="dedicated-library" account={a.account} initial={data} initialArea="library" libraryEntry/>;
}
