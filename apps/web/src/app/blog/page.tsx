import { Button } from "@mlbb/ui/button";
import { Input } from "@mlbb/ui/input";
import { Card } from "@mlbb/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@mlbb/ui/avatar";
import Image from "next/image";
import { Search, Clock, User } from "lucide-react";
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
    <main className="min-h-screen bg-background py-8 lg:py-12 relative overflow-hidden">
      {/* Background Effects */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute left-1/4 top-0 h-96 w-96 rounded-full bg-cyan-500/5 blur-[150px]" />
        <div className="absolute right-1/4 bottom-0 h-96 w-96 rounded-full bg-purple-500/5 blur-[150px]" />
      </div>

      <div className="relative max-w-6xl mx-auto px-4 lg:px-8">
        {/* Header Section */}
        <div className="mb-12 rounded-2xl border border-white/10 bg-linear-to-br from-slate-900/90 to-slate-900/50 p-8 backdrop-blur-xl">
          {/* Background effects inside header */}
          <div className="pointer-events-none absolute inset-0 overflow-hidden rounded-2xl">
            <div className="absolute -inset-e-20 -top-20 h-40 w-40 rounded-full bg-cyan-500/10 blur-3xl" />
            <div className="absolute -inset-s-20 -bottom-20 h-40 w-40 rounded-full bg-purple-500/10 blur-3xl" />
          </div>

          <div className="relative">
            <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-cyan-500/30 bg-cyan-500/10 px-3 py-1.5">
              <span className="text-xl">📝</span>
              <span className="text-sm font-medium text-cyan-400">وبلاگ و راهنما</span>
            </div>

            <h2 className="text-4xl lg:text-5xl font-black text-white mb-4">
              وبلاگ موبایل لجندز
            </h2>
            <p className="text-lg text-white/70 mb-8 max-w-2xl">
              جدیدترین راهنماها، استراتژی‌ها و تحلیل‌های بازی Mobile Legends: Bang Bang
            </p>

            {/* Search Bar */}
            <div className="relative max-w-md">
              <Input
                type="text"
                placeholder="جستجو در وبلاگ..."
                className="h-12 w-full rounded-xl border-white/10 bg-white/5 px-4 ps-12 text-sm backdrop-blur-sm transition-all hover:border-white/20 hover:bg-white/10 focus:border-cyan-500/50 focus:ring-1 focus:ring-cyan-500/20"
                dir="rtl"
              />
              <div className="absolute inset-s-4 top-1/2 -translate-y-1/2 pointer-events-none">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-cyan-500/10">
                  <Search className="h-4 w-4 text-cyan-400" />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Category Filter */}
        <div className="mb-8 flex flex-wrap gap-2">
          <Button
            variant="outline"
            className="rounded-xl text-sm transition-all border-cyan-500/30 bg-cyan-500/10 text-cyan-400 hover:bg-cyan-500/20"
          >
            همه
          </Button>
          {categories.map((category) => (
            <Button
              key={category.name}
              variant="outline"
              className="rounded-xl text-sm transition-all border-white/10 bg-white/5 text-white/70 hover:border-white/20 hover:bg-white/10 hover:text-white"
            >
              {category.name} ({category.count})
            </Button>
          ))}
        </div>

        {/* Featured Post */}
        {featuredPost && (
          <Link href={`/blog/${featuredPost.slug}`}>
            <Card className="group relative mb-12 overflow-hidden rounded-2xl border border-white/10 bg-white/5 backdrop-blur-sm transition-all duration-300 hover:border-cyan-500/30 hover:shadow-lg hover:shadow-cyan-500/10">
              {/* Background glow */}
              <div className="pointer-events-none absolute -inset-e-20 -top-20 h-60 w-60 rounded-full bg-cyan-500/10 blur-[80px] transition-all duration-500 group-hover:bg-cyan-500/20" />

              <div className="relative grid md:grid-cols-3 gap-0">
                {/* Featured Image */}
                <div className="md:col-span-1 h-64 md:h-auto overflow-hidden">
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
                <div className="md:col-span-2 p-6 lg:p-8 flex flex-col justify-center">
                  <div className="flex items-center gap-3 mb-4">
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-cyan-500/30 bg-cyan-500/10 px-3 py-1.5 text-xs font-semibold text-cyan-400">
                      {featuredPost.category}
                    </span>
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-500/30 bg-amber-500/10 px-3 py-1.5 text-xs font-semibold text-amber-400">
                      ⭐ ویژه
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
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {remainingPosts.map((post) => (
            <Link key={post.slug} href={`/blog/${post.slug}`}>
              <Card className="group h-full overflow-hidden rounded-2xl border border-white/10 bg-white/5 backdrop-blur-sm transition-all duration-300 hover:border-cyan-500/30 hover:shadow-lg hover:shadow-cyan-500/10 flex flex-col">
                {/* Image */}
                <div className="h-48 overflow-hidden">
                  <Image
                    src={post.image || "/placeholder.svg"}
                    alt={post.title}
                    width={300}
                    height={200}
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
                  />
                </div>

                {/* Content */}
                <div className="p-4 lg:p-6 flex flex-col flex-1">
                  <div className="flex items-center gap-2 mb-3">
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-cyan-500/30 bg-cyan-500/10 px-2.5 py-1 text-xs font-semibold text-cyan-400">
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
