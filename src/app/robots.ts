import type { MetadataRoute } from "next";
import { site } from "@/content";

export const dynamic = "force-static"; // written to a file at build time (static export)

export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: "*", allow: "/" }, sitemap: `${site.url}/sitemap.xml` };
}
