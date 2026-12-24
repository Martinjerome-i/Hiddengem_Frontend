import Link from "next/link";
import { API_BASE_URL } from "@/lib/config";

export default function HomePage() {
  return (
    <main className="scaffold-main">
      <h1>Hidden Gem Cafe</h1>
      <p>
        Next.js App Router migration foundation (Phase 2B scaffold). The
        existing production static site remains intact.
      </p>
      <p>
        Configured API base: <code>{API_BASE_URL}</code>
      </p>
      <p>
        <Link href="/admin">Go to Admin Scaffold</Link>
      </p>
    </main>
  );
}
