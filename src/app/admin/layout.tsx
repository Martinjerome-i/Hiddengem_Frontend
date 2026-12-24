import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Hidden Gem Cafe — Admin",
  description: "Hidden Gem Cafe Admin Panel (Next.js scaffold)",
};

export default function AdminLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return <div className="admin-shell">{children}</div>;
}
