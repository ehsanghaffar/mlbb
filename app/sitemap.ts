import type { MetadataRoute } from 'next'

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    {
      url: 'https://mlbbhub.ir/',
      lastModified: new Date(),
    },
    {
      url: 'https://mlbbhub.ir/hero-tier',
      lastModified: new Date(),
    }
  ]
}
