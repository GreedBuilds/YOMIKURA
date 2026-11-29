import {redirect} from "next/navigation";
import {readAccount} from "@/lib/auth/read-account";
import {homeForRole} from "@/lib/auth/roles";
import {AuthorWorkspace} from "./author-workspace";
import "../role-preview.css";
import "../mobile-role.css";
import "../live-workspace.css";
export default async function Page(){
 const r=await readAccount();if(r.kind==="guest")redirect("/login");if(r.kind==="denied")redirect("/account-unavailable");
 if(r.kind!=="authenticated")return <main style={{padding:32}}><h1>Workspace unavailable</h1><a href="/preview/creator">Try again</a></main>;
 if(r.account.role!=="author")redirect(homeForRole(r.account.role));
 return <AuthorWorkspace account={r.account}/>;
}
