import {library} from "@/lib/guides";
import pages from "@/lib/industries.json";
import type { MetadataRoute } from "next";
import { AGENCY } from "@/lib/constants";
import { SITEMAP_ROUTES } from "@/lib/seo";

export const revalidate=300;
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const {guides}=await library();

  // A date is given only where we know it. Google ignores dates that always say "now".
  return [...SITEMAP_ROUTES,{path:"/resources",priority:0.75,changeFrequency:"weekly" as const},...guides.map(g=>({path:"/resources/"+g.slug,priority:0.75,changeFrequency:"monthly" as const,updated:g.published?new Date(g.published*1000).toISOString():undefined})),...pages.map(p=>({path:"/ai-receptionist-for-"+p.slug,priority:0.85,changeFrequency:"monthly" as const}))].map((route) => ({
    url: `${AGENCY.domain}${route.path === "/" ? "" : route.path}`,
    lastModified: "updated" in route ? route.updated : undefined,
    changeFrequency: route.changeFrequency,
    priority: route.priority,
  }));
}
