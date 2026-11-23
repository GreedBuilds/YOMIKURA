import type { Metadata } from "next";
import { AuthScreen } from "@/components/auth/auth-screen";
export const metadata: Metadata = { title: "Author Application" };
export default function Page() { return <AuthScreen mode="author" />; }
