import {redirect} from "next/navigation";
import {readAccount} from "@/lib/auth/read-account";
export default async function LibraryPage(){
 const a=await readAccount();
 if(a.kind==="authenticated"){
  if(a.account.role==="admin")redirect("/preview/admin");
  if(a.account.role==="reader"&&!a.account.onboardingChoice)redirect("/onboarding");
  redirect("/preview/reader?area=library");
 }
 if(a.kind==="denied")redirect("/account-unavailable");
 if(a.kind==="unavailable")return <main style={{padding:32}}><h1>Library unavailable</h1><p>Unable to verify your account. Please refresh to try again.</p></main>;
 redirect("/login?next=/preview/reader");
}
