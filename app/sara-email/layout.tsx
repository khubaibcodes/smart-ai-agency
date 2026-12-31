import type { Metadata } from "next";

/** Opened from a private email link, so it stays out of search results. */
export const metadata: Metadata = {
  title: "Email preferences",
  robots: { index: false, follow: false },
};

export default function SaraEmailLayout({ children }: { children: React.ReactNode }) {
  return children;
}
