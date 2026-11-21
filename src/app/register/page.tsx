import type { Metadata } from "next";
import { AuthScreen } from "@/components/auth/auth-screen";
export const metadata: Metadata = { title: "Create Account" };
export default function Page() { return <AuthScreen mode="register" />; }
