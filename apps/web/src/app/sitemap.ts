import type { MetadataRoute } from 'next'
import { heroesApi } from '@mlbb/api-client'

const BASE_URL = 'https://mlbbhub.ir'

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  // Static pages
  const staticPages: MetadataRoute.Sitemap = [
    {
      url: `${BASE_URL}/`,
      lastModified: new Date(),
      changeFrequency: 'daily',
      priority: 1,
    },
    {
      url: `${BASE_URL}/hero-tier`,
      lastModified: new Date(),
      changeFrequency: 'daily', // Tier lists update frequently
      priority: 0.9,
    },
    {
      url: `${BASE_URL}/heroes`,
      lastModified: new Date(),
      changeFrequency: 'weekly',
      priority: 0.8,
    },
    {
      url: `${BASE_URL}/counter-pick`,
      lastModified: new Date(),
      changeFrequency: 'weekly',
      priority: 0.9,
    },
    {
      url: `${BASE_URL}/emblem`,
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: 0.8,
    },
    {
      url: `${BASE_URL}/blog`,
      lastModified: new Date(),
      changeFrequency: 'weekly',
      priority: 0.7,
    },
  ]

  // Dynamic hero pages - critical for SEO crawlability
  const heroPages: MetadataRoute.Sitemap = []

  try {
    let cursor: string | undefined

    do {
      const heroPage = await heroesApi.list({
        limit: 200,
        sort: 'name_asc',
        cursor,
      })

      heroPages.push(
        ...heroPage.items.map((hero) => ({
          url: `${BASE_URL}/heroes/${hero.hero_name}`,
          lastModified: new Date(),
          changeFrequency: 'weekly' as const,
          priority: 0.8,
        })),
      )
      cursor = heroPage.nextCursor ?? undefined
    } while (cursor)
  } catch (error) {
    console.error('Failed to fetch heroes for sitemap:', error)
  }

  // Blog posts (add when you have dynamic blog posts)
  const blogPosts: MetadataRoute.Sitemap = [
    {
      url: `${BASE_URL}/blog/1`,
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: 0.6,
    },
  ]

  return [...staticPages, ...heroPages, ...blogPosts]
}