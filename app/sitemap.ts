import pages from "@/lib/industries.json";
import type { MetadataRoute } from "next";
import { AGENCY } from "@/lib/constants";
import { SITEMAP_ROUTES } from "@/lib/seo";

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date();

  return [...SITEMAP_ROUTES,...pages.map(p=>({path:"/ai-receptionist-for-"+p.slug,priority:0.85,changeFrequency:"monthly" as const}))].map((route) => ({
    url: `${AGENCY.domain}${route.path === "/" ? "" : route.path}`,
    lastModified,
    changeFrequency: route.changeFrequency,
    priority: route.priority,
  }));
}
