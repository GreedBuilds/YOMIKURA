import { NextResponse } from "next/server";
import { readAccount } from "@/lib/auth/read-account";
export const dynamic="force-dynamic";
export async function GET(){
 const r=await readAccount();const headers={"Cache-Control":"private, no-store"};
 if(r.kind==="authenticated")return NextResponse.json(r.account,{headers});
 if(r.kind==="guest")return NextResponse.json({error:"Not authenticated"},{status:401,headers});
 if(r.kind==="denied")return NextResponse.json({error:"Account unavailable"},{status:403,headers});
 return NextResponse.json({error:"Authentication temporarily unavailable"},{status:503,headers});
}
