import type { MetadataRoute } from 'next'
import { heroesApi } from '@mlbb/api-client'
import { getAllPosts } from '@mlbb/shared/blog'

const BASE_URL = 'https://mlbbhub.ir'

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  // Static pages
  const staticPages: MetadataRoute.Sitemap = [
    {
      url: `${BASE_URL}/`,
      changeFrequency: 'daily',
      priority: 1,
    },
    {
      url: `${BASE_URL}/hero-tier`,
      changeFrequency: 'daily', // Tier lists update frequently
      priority: 0.9,
    },
    {
      url: `${BASE_URL}/heroes`,
      changeFrequency: 'weekly',
      priority: 0.8,
    },
    {
      url: `${BASE_URL}/counter-pick`,
      changeFrequency: 'weekly',
      priority: 0.9,
    },
    {
      url: `${BASE_URL}/emblem`,
      changeFrequency: 'monthly',
      priority: 0.8,
    },
    {
      url: `${BASE_URL}/blog`,
      changeFrequency: 'weekly',
      priority: 0.7,
    },
    {
      url: `${BASE_URL}/ai-chat`,
      changeFrequency: 'monthly',
      priority: 0.6,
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
          url: `${BASE_URL}/heroes/${encodeURIComponent(hero.hero_name)}`,
          changeFrequency: 'weekly' as const,
          priority: 0.8,
        })),
      )
      cursor = heroPage.nextCursor ?? undefined
    } while (cursor)
  } catch (error) {
    console.error('Failed to fetch heroes for sitemap:', error)
  }

  // List only published articles using their real slugs.
  const posts = await getAllPosts({ published: true })
  const blogPosts: MetadataRoute.Sitemap = posts.map((post) => ({
    url: `${BASE_URL}/blog/${encodeURIComponent(post.slug)}`,
    changeFrequency: 'monthly',
    priority: 0.6,
  }))

  return [...staticPages, ...heroPages, ...blogPosts]
}