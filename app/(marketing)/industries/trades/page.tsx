import { redirect } from "next/navigation";

/** Legacy trades URL → home-services (HVAC / plumbing SEO page). */
export default function TradesRedirectPage() {
  redirect("/industries/home-services");
}
