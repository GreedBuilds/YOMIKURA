import {redirect} from "next/navigation";
import type {Metadata} from "next";
import {readAccount} from "@/lib/auth/read-account";
import {AccountNotice} from "@/components/account/account-notice";
import {AccountPage} from "@/components/account/account-page";
export const metadata:Metadata={title:"My Account"};
export default async function Page(){
 const r=await readAccount();
 if(r.kind==="guest")redirect("/login?next=/account");
 if(r.kind==="denied")redirect("/account-unavailable");
 if(r.kind==="unavailable")return <AccountNotice title="Account unavailable" detail="We could not verify your session. Please try again." retry="/account"/>;
 if(r.account.role==="reader"&&!r.account.onboardingChoice)redirect("/onboarding");
 return <AccountPage account={r.account}/>;
}
