import type { MetadataRoute } from "next";
import { site } from "@/content";

// Add an entry here for every new page (e.g. /projects/booking-platform case studies).
export const dynamic = "force-static"; // written to a file at build time (static export)

export default function sitemap(): MetadataRoute.Sitemap {
  return [{ url: site.url, changeFrequency: "monthly", priority: 1 }];
}
