import type { MetadataRoute } from "next";
import { getSiteData } from "@/lib/data";
import { isOn } from "@/lib/sections";
import { SITE_URL } from "@/lib/supabase/env";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const { projects, settings } = await getSiteData();
  const page = (path: string) => ({
    url: `${SITE_URL}/en${path}`,
    lastModified: new Date(),
    alternates: { languages: { en: `${SITE_URL}/en${path}`, fr: `${SITE_URL}/fr${path}` } },
  });
  return [page(""), ...(isOn(settings.sections, "work") ? projects.map((p) => page(`/work/${p.slug}`)) : [])];
}
