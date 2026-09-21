import { Button } from "@mlbb/ui/components/button";
import { Input } from "@mlbb/ui/components/input";
import { Card } from "@mlbb/ui/components/card";
import { Avatar, AvatarFallback, AvatarImage } from "@mlbb/ui/components/avatar";
import Image from "next/image";
import { Search, Clock } from "lucide-react";
import Link from "next/link";
import type { Metadata } from "next";
import { getAllPosts, getFeaturedPost, getCategories } from "@mlbb/shared/blog";

export const metadata: Metadata = {
  title: "وبلاگ و راهنما – آموزش و استراتژی موبایل لجندز | MLBB Hub",
  description:
    "آموزش موبایل لجندز، استراتژی رنک بالاتر، راهنمای هیروها، بیلد آیتم‌ها و تحلیل متا. نکات حرفه‌ای برای پیشرفت در MLBB.",
  keywords: [
    "آموزش موبایل لجندز",
    "استراتژی MLBB",
    "راهنمای بازی",
    "Mobile Legends guide",
    "MLBB tips",
    "رنک بالاتر موبایل لجندز",
    "تحلیل متا",
    "بیلد آیتم",
  ],
  alternates: {
    canonical: "https://mlbbhub.ir/blog",
  },
  openGraph: {
    type: "website",
    title: "وبلاگ و راهنما – آموزش موبایل لجندز | MLBB Hub",
    description:
      "آموزش موبایل لجندز، استراتژی رنک بالاتر، راهنمای هیروها و تحلیل متا.",
    url: "https://mlbbhub.ir/blog",
    siteName: "MLBB Hub",
    locale: "fa_IR",
    images: [
      {
        url: "https://mlbbhub.ir/mlbb-og-image.png",
        width: 1200,
        height: 630,
        alt: "بلاگ فارسی موبایل لجندز – مقالات، اخبار و تحلیل‌های بازی",
      },
      {
        url: "https://mlbbhub.ir/mlbb-og-image.png",
        width: 1200,
        height: 630,
        alt: "بلاگ فارسی موبایل لجندز – مقالات، اخبار و تحلیل‌های بازی",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "وبلاگ – آموزش موبایل لجندز | MLBB Hub",
    description: "استراتژی و نکات حرفه‌ای برای پیشرفت در MLBB",
    images: ["https://mlbbhub.ir/mlbb-og-image.png"],
  },
};

export default async function BlogPage() {
  const allPosts = await getAllPosts({ published: true });
  const featuredPost = await getFeaturedPost();
  const categories = await getCategories();

  const remainingPosts = allPosts.filter(
    (post) => !featuredPost || post.slug !== featuredPost.slug
  );

  return (
    <main className="relative min-h-screen overflow-hidden bg-background py-8 lg:py-12">
      <div className="relative mx-auto max-w-6xl px-4 lg:px-8">
        {/* Header Section */}
        <div className="mb-8 border border-white/10 bg-deep-navy p-5 sm:mb-12 sm:p-8">
          <div className="relative">
            <div className="mb-4 inline-flex items-center gap-2 border-s-2 border-cyan-bright ps-3 text-sm font-medium text-cyan-300">
              <span>وبلاگ و راهنما</span>
            </div>

            <h2 className="mb-4 text-3xl font-black text-white sm:text-4xl lg:text-5xl">
              وبلاگ موبایل لجندز
            </h2>
            <p className="mb-8 max-w-2xl text-sm leading-7 text-white/70 sm:text-lg">
              جدیدترین راهنماها، استراتژی‌ها و تحلیل‌های بازی Mobile Legends: Bang Bang
            </p>

            {/* Search Bar */}
            <div className="relative max-w-md">
              <Input
                type="text"
                placeholder="جستجو در وبلاگ..."
                className="h-12 w-full rounded-md border-white/15 bg-black/10 px-4 ps-12 text-sm transition-colors hover:border-white/25 hover:bg-black/20 focus:border-cyan-500/50 focus:ring-1 focus:ring-cyan-500/20"
                dir="rtl"
              />
              <div className="absolute inset-s-4 top-1/2 -translate-y-1/2 pointer-events-none">
                <div className="flex h-8 w-8 items-center justify-center rounded-md bg-cyan-500/10">
                  <Search className="h-4 w-4 text-cyan-400" />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Category Filter */}
        <div className="mb-8 flex flex-nowrap gap-2 overflow-x-auto pb-1">
          <Button
            variant="outline"
            className="shrink-0 rounded-md border-cyan-500/30 bg-cyan-500/10 text-sm text-cyan-300 hover:bg-cyan-500/20"
          >
            همه
          </Button>
          {categories.map((category) => (
            <Button
              key={category.name}
              variant="outline"
              className="shrink-0 rounded-md border-white/10 bg-white/5 text-sm text-white/70 hover:border-white/20 hover:bg-white/10 hover:text-white"
            >
              {category.name} ({category.count})
            </Button>
          ))}
        </div>

        {/* Featured Post */}
        {featuredPost && (
          <Link href={`/blog/${featuredPost.slug}`}>
            <Card className="group relative mb-8 overflow-hidden border border-white/10 bg-deep-navy transition-colors hover:border-cyan-500/30 sm:mb-12">
              <div className="relative grid gap-0 md:grid-cols-3">
                {/* Featured Image */}
                <div className="h-56 overflow-hidden md:col-span-1 md:h-auto">
                  <Image
                    src={featuredPost.image || "/placeholder.svg"}
                    alt={`Featured blog post: ${featuredPost.title}`}
                    width={400}
                    height={400}
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
                    priority
                  />
                </div>

                {/* Featured Content */}
                <div className="flex flex-col justify-center p-5 sm:p-6 lg:p-8 md:col-span-2">
                  <div className="mb-4 flex items-center gap-3">
                    <span className="inline-flex items-center border-s-2 border-cyan-bright bg-cyan-500/10 px-3 py-1.5 text-xs font-semibold text-cyan-300">
                      {featuredPost.category}
                    </span>
                    <span className="inline-flex items-center border-s-2 border-draft-amber bg-draft-amber/10 px-3 py-1.5 text-xs font-semibold text-draft-amber">
                      ویژه
                    </span>
                  </div>

                  <h3 className="text-2xl lg:text-3xl font-bold text-white mb-3 line-clamp-2 group-hover:text-cyan-300 transition-colors">
                    {featuredPost.title}
                  </h3>

                  <p className="text-white/70 mb-4 line-clamp-2">
                    {featuredPost.excerpt}
                  </p>

                  <div className="flex items-center gap-4 text-sm text-white/50">
                    <div className="flex items-center gap-2">
                      <Avatar className="h-6 w-6">
                        <AvatarImage src={featuredPost.author.image} />
                        <AvatarFallback>
                          {featuredPost.author.name.charAt(0)}
                        </AvatarFallback>
                      </Avatar>
                      <span>{featuredPost.author.name}</span>
                    </div>
                    <span>•</span>
                    <span>{featuredPost.date}</span>
                    <span>•</span>
                    <div className="flex items-center gap-1">
                      <Clock className="h-4 w-4" />
                      <span>{featuredPost.readingTime}</span>
                    </div>
                  </div>
                </div>
              </div>
            </Card>
          </Link>
        )}

        {/* Posts Grid */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 lg:gap-6">
          {remainingPosts.map((post) => (
            <Link key={post.slug} href={`/blog/${post.slug}`}>
              <Card className="group flex h-full flex-col overflow-hidden border border-white/10 bg-deep-navy transition-colors hover:border-cyan-500/30">
                {/* Image */}
                <div className="h-44 overflow-hidden">
                  <Image
                    src={post.image || "/placeholder.svg"}
                    alt={post.title}
                    width={300}
                    height={200}
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
                  />
                </div>

                {/* Content */}
                <div className="flex flex-1 flex-col p-4 lg:p-6">
                  <div className="flex items-center gap-2 mb-3">
                    <span className="inline-flex items-center border-s-2 border-cyan-bright bg-cyan-500/10 px-2.5 py-1 text-xs font-semibold text-cyan-300">
                      {post.category}
                    </span>
                  </div>

                  <h3 className="text-lg font-bold text-white mb-2 line-clamp-2 group-hover:text-cyan-300 transition-colors">
                    {post.title}
                  </h3>

                  <p className="text-sm text-white/60 mb-4 line-clamp-2 flex-1">
                    {post.excerpt}
                  </p>

                  <div className="flex items-center gap-2 text-xs text-white/50">
                    <span>{post.date}</span>
                    <span>•</span>
                    <div className="flex items-center gap-1">
                      <Clock className="h-3 w-3" />
                      <span>{post.readingTime}</span>
                    </div>
                  </div>
                </div>
              </Card>
            </Link>
          ))}
        </div>

        {/* No Posts State */}
        {allPosts.length === 0 && (
          <div className="text-center py-12">
            <p className="text-white/50 text-lg">هنوز مقاله‌ای منتشر نشده است</p>
          </div>
        )}
      </div>
    </main>
  );
}
