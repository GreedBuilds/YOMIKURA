import type { Metadata } from "next";
import { AuthScreen } from "@/components/auth/auth-screen";
export const metadata: Metadata = { title: "Reset Password" };
export default function Page() { return <AuthScreen mode="reset" />; }
