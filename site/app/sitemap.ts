import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/config";

export default function sitemap(): MetadataRoute.Sitemap {
  return ["", "/judges", "/privacy", "/support"].map((path) => ({ url: `${siteUrl}${path}` }));
}
