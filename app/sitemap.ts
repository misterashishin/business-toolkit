import type { MetadataRoute } from 'next';
import { tools } from '@/lib/tools';
import { siteUrl, canonicalToolUrl } from '@/lib/project';
export const dynamic = 'force-static';
export default function sitemap(): MetadataRoute.Sitemap {
  return [{ url: siteUrl + '/' }, ...tools.map(t => ({ url: canonicalToolUrl(t.id) }))];
}
