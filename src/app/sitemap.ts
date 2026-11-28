import type { MetadataRoute } from "next";
import { getSiteData } from "@/lib/data";
import { SITE_URL } from "@/lib/supabase/env";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const { projects } = await getSiteData();
  const page = (path: string) => ({
    url: `${SITE_URL}/en${path}`,
    lastModified: new Date(),
    alternates: { languages: { en: `${SITE_URL}/en${path}`, fr: `${SITE_URL}/fr${path}` } },
  });
  return [page(""), ...projects.map((p) => page(`/work/${p.slug}`))];
}
