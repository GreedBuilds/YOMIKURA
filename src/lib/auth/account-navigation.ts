import {homeForRole,mayEnterWorkspace,type AccountRole} from "./roles";
export const LOGIN_DESTINATION_COOKIE="ym-login-destination";
export function safeAccountDestination(value:string|null|undefined,role:AccountRole):string|null{
 if(value==="/account")return homeForRole(role);
 if(value==="/library")return value;
 if(value==="/preview/admin"&&role==="admin")return value;
 if(value==="/preview/creator"&&role==="author")return value;
 if((value==="/preview/reader"||value==="/preview/reader?area=history"||value==="/preview/reader?area=reading")&&mayEnterWorkspace(role,"reader"))return value;
 if(value==="/preview/reader?area=library"&&mayEnterWorkspace(role,"reader"))return "/library";
 return null;
}
