import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/config";
import demoPages from "@/data/demo-pages.json";
import { robotsRules } from "@/lib/robots-rules";

export default function robots(): MetadataRoute.Robots {
  return { rules: robotsRules(demoPages), sitemap: `${siteUrl}/sitemap.xml` };
}
