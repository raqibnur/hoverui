import type { MetadataRoute } from "next";

import { SITE_URL, effects } from "@/lib/registry";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: SITE_URL },
    ...effects.map(({ slug }) => ({ url: `${SITE_URL}/effects/${slug}` })),
  ];
}
