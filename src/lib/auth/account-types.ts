import type { AccountRole } from "@/lib/auth/roles";
export type Account = { user:{id:string;email?:string;name:string|null};role:AccountRole;onboardingChoice:"reader"|"author"|null };
export type AccountResult = { kind:"authenticated";account:Account } | {kind:"guest"} | {kind:"denied"} | {kind:"unavailable"};
