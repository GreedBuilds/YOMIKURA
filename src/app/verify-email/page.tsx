import type { Metadata } from "next";
import { AuthScreen } from "@/components/auth/auth-screen";
export const metadata: Metadata = { title: "Verify Email" };
export default function Page() { return <AuthScreen mode="verify" />; }
