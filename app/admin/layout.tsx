import type { Metadata } from "next";
import AdminShell from "@/components/admin/AdminShell";

export const metadata: Metadata = {
  title: "Owner panel · Smart AI Solutions",
  robots: { index: false, follow: false, nocache: true },
};

/**
 * Owner / staff panel only — not wrapped by marketing Navbar/Footer.
 * Public users have no nav link here; robots.txt already disallows /admin.
 */
export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return <AdminShell>{children}</AdminShell>;
}
