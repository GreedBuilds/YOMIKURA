import Link from "next/link";

export default function AccountUnavailable() {
  return <main style={{ maxWidth: 560, margin: "12vh auto", padding: 24, lineHeight: 1.6 }}>
    <h1>Account access unavailable</h1>
    <p>Your account cannot access this workspace. Contact Yomikura support if you believe this is incorrect.</p>
    <Link href="/">Return to Yomikura</Link>
  </main>;
}
