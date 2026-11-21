import type { Metadata } from "next";
import { AuthScreen } from "@/components/auth/auth-screen";
export const metadata: Metadata = { title: "Forgot Password" };
export default function Page() { return <AuthScreen mode="forgot" />; }
