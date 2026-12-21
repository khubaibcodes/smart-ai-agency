import {library} from "@/lib/guides";
import pages from "@/lib/industries.json";
import type { MetadataRoute } from "next";
import { AGENCY } from "@/lib/constants";
import { SITEMAP_ROUTES } from "@/lib/seo";

export const revalidate=300;
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const {guides}=await library();
  const lastModified = new Date();

  return [...SITEMAP_ROUTES,...["/resources",...guides.map(g=>"/resources/"+g.slug)].map(path=>({path,priority:0.75,changeFrequency:"weekly" as const})),...pages.map(p=>({path:"/ai-receptionist-for-"+p.slug,priority:0.85,changeFrequency:"monthly" as const}))].map((route) => ({
    url: `${AGENCY.domain}${route.path === "/" ? "" : route.path}`,
    lastModified,
    changeFrequency: route.changeFrequency,
    priority: route.priority,
  }));
}
