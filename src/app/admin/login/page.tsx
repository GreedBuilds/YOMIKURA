import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AuthScreen } from "@/components/auth/auth-screen";
import { readAccount } from "@/lib/auth/read-account";
export const metadata:Metadata={title:"Administrator Sign In"};
export default async function Page(){
 const r=await readAccount();
 if(r.kind==="authenticated"&&r.account.role==="admin")redirect("/preview/admin");
 return <AuthScreen mode="admin"/>;
}
