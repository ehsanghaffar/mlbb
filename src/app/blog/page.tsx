import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import Image from "next/image";
import { Search, Clock, User } from "lucide-react";
import Link from "next/link";

// Mock blog posts data
const blogPosts = [
  {
    id: "1",
    title: "استراتژی‌های برتر برای رنک بالاتر",
    excerpt:
      "یاد بگیرید چگونه می‌توانید با تاکتیک‌های صحیح و انتخاب هیرو مناسب به رنک بالاتر برسید.",
    author: {
      name: "احمد کاویانی",
      image: "/gaming-avatar-1.jpg",
    },
    date: "۱۴۰۲/۱۰/۲۵",
    readTime: "۸ دقیقه",
    category: "استراتژی",
    image: "/mlbb-strategy-guide.jpg",
    tags: ["استراتژی", "رنک", "تاکتیک"],
  },
  {
    id: "2",
    title: "معرفی هیروی جدید: آبسیدیا",
    excerpt: "تمام قابلیت‌ها و تریکاها برای بهترین عملکرد با آبسیدیا را در این راهنمای جامع بخوانید.",
    author: {
      name: "سارا محمدی",
      image: "/gaming-avatar-2.jpg",
    },
    date: "۱۴۰۲/۱۰/۲۰",
    readTime: "۵ دقیقه",
    category: "هیرو",
    image: "/mlbb-hero-absidia.webp",
    tags: ["آبسیدیا", "معرفی", "راهنمای"],
  },
  {
    id: "3",
    title: "بیلد آیتم بهینه برای هر هیرو",
    excerpt: "کشف کنید کدام ترکیب آیتم‌ها برای هر نقش در تیم شما بهترین عملکرد دارند.",
    author: {
      name: "علی رضایی",
      image: "/gaming-avatar-3.jpg",
    },
    date: "۱۴۰۲/۱۰/۱۵",
    readTime: "۱۵ دقیقه",
    category: "بیلد",
    image: "/mlbb-item-builds.png",
    tags: ["آیتم", "بیلد", "هیروها"],
  },
  {
    id: "4",
    title: "تحلیل متا فعلی: نوامبر ۲۰۲۵",
    excerpt: "بررسی کامل تیرلیست هیروها، هیروهای مناسب برای این ماه.",
    author: {
      name: "محسن احمدی",
      image: "/gaming-avatar-4.jpg",
    },
    date: "۱۴۰۲/۱۱/۲۰",
    readTime: "۲۰ دقیقه",
    category: "تحلیل متا",
    image: "/mlbb-meta-analysis.webp",
    tags: ["متا", "تحلیل", "هیروها"],
  }
];

import type { Metadata } from "next";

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
  },
  twitter: {
    card: "summary_large_image",
    title: "وبلاگ – آموزش موبایل لجندز | MLBB Hub",
    description: "استراتژی و نکات حرفه‌ای برای پیشرفت در MLBB",
  },
};

export default function BlogPage() {
  const categories = ["همه", "استراتژی", "هیرو", "بیلد", "تحلیل متا", "تیم‌ورک"];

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
            <div className="absolute -end-20 -top-20 h-40 w-40 rounded-full bg-cyan-500/10 blur-3xl" />
            <div className="absolute -start-20 -bottom-20 h-40 w-40 rounded-full bg-purple-500/10 blur-3xl" />
          </div>

          <div className="relative">
            <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-cyan-500/30 bg-cyan-500/10 px-3 py-1.5">
              <span className="text-xl">📝</span>
              <span className="text-sm font-medium text-cyan-400">وبلاگ و راهنما</span>
            </div>

            <h2 className="text-4xl lg:text-5xl font-black text-white mb-4">
              وبلاگ MLBB Hub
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
              <div className="absolute start-4 top-1/2 -translate-y-1/2 pointer-events-none">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-cyan-500/10">
                  <Search className="h-4 w-4 text-cyan-400" />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Category Filter */}
        <div className="mb-8 flex flex-wrap gap-2">
          {categories.map((category, idx) => (
            <Button
              key={category}
              variant="outline"
              className={`rounded-xl text-sm transition-all ${
                category === "همه"
                  ? "border-cyan-500/30 bg-cyan-500/10 text-cyan-400 hover:bg-cyan-500/20"
                  : "border-white/10 bg-white/5 text-white/70 hover:border-white/20 hover:bg-white/10 hover:text-white"
              }`}
            >
              {category}
            </Button>
          ))}
        </div>

        {/* Featured Post */}
        <Link href={`/blog/${blogPosts[0].id}`}>
          <Card className="group relative mb-12 overflow-hidden rounded-2xl border border-white/10 bg-white/5 backdrop-blur-sm transition-all duration-300 hover:border-cyan-500/30 hover:shadow-lg hover:shadow-cyan-500/10">
            {/* Background glow */}
            <div className="pointer-events-none absolute -end-20 -top-20 h-60 w-60 rounded-full bg-cyan-500/10 blur-[80px] transition-all duration-500 group-hover:bg-cyan-500/20" />

            <div className="relative grid md:grid-cols-3 gap-0">
              {/* Featured Image */}
              <div className="md:col-span-1 h-64 md:h-auto overflow-hidden">
                <Image
                  src={blogPosts[0].image || "/placeholder.svg"}
                  alt={`Featured blog post: ${blogPosts[0].title}`}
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
                    {blogPosts[0].category}
                  </span>
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-500/30 bg-amber-500/10 px-3 py-1.5 text-xs font-semibold text-amber-400">
                    ⭐ ویژه
                  </span>
                </div>

                <h2 className="text-2xl lg:text-3xl font-bold text-white mb-4 transition-colors group-hover:text-cyan-400">
                  {blogPosts[0].title}
                </h2>

                <p className="text-white/60 mb-6 line-clamp-2 text-pretty leading-relaxed">
                  {blogPosts[0].excerpt}
                </p>

                <div className="flex flex-wrap items-center gap-4 border-t border-white/10 pt-6">
                  <div className="flex items-center gap-2.5">
                    <Avatar className="h-9 w-9 ring-2 ring-cyan-500/20">
                      <AvatarImage
                        src={blogPosts[0].author.image || "/placeholder.svg"}
                        alt={blogPosts[0].author.name}
                      />
                      <AvatarFallback className="bg-linear-to-br from-cyan-500 to-cyan-600 text-white text-xs font-bold">
                        {blogPosts[0].author.name[0]}
                      </AvatarFallback>
                    </Avatar>
                    <span className="text-sm text-white/80">{blogPosts[0].author.name}</span>
                  </div>

                  <div className="flex items-center gap-1.5 text-sm text-white/60">
                    <Clock className="h-4 w-4" />
                    <span>{blogPosts[0].readTime}</span>
                  </div>

                  <span className="text-sm text-white/40">{blogPosts[0].date}</span>
                </div>
              </div>
            </div>
          </Card>
        </Link>

        {/* Blog Posts Grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {blogPosts.slice(1).map((post) => (
            <Link key={post.id} href={`/blog/${post.id}`}>
              <Card className="group relative h-full overflow-hidden rounded-2xl border border-white/10 bg-white/5 backdrop-blur-sm transition-all duration-300 hover:border-white/20 hover:bg-white/10">
                {/* Background glow */}
                <div className="pointer-events-none absolute -end-10 -top-10 h-32 w-32 rounded-full bg-cyan-500/5 blur-[60px] transition-all duration-500 group-hover:bg-cyan-500/10" />

                {/* Post Image */}
                <div className="relative h-48 overflow-hidden m-3 mb-0 rounded-xl">
                  <Image
                    src={post.image || "/placeholder.svg"}
                    alt={`Blog post thumbnail: ${post.title}`}
                    width={400}
                    height={300}
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
                  />
                  <div className="absolute inset-0 bg-linear-to-t from-black/50 to-transparent" />
                  <span className="absolute bottom-3 start-3 inline-flex items-center gap-1.5 rounded-lg border border-white/20 bg-black/40 px-2.5 py-1 text-xs font-semibold text-white backdrop-blur-sm">
                    {post.category}
                  </span>
                </div>

                {/* Post Content */}
                <div className="relative p-4 flex flex-col flex-1">
                  <h3 className="text-lg font-bold text-white mb-2 line-clamp-2 transition-colors group-hover:text-cyan-400">
                    {post.title}
                  </h3>

                  <p className="text-sm text-white/60 mb-4 line-clamp-2 flex-1 leading-relaxed">
                    {post.excerpt}
                  </p>

                  {/* Meta Info */}
                  <div className="flex flex-wrap items-center gap-3 border-t border-white/10 pt-3">
                    <div className="flex items-center gap-2">
                      <Avatar className="h-6 w-6 ring-1 ring-white/10">
                        <AvatarImage
                          src={post.author.image || "/placeholder.svg"}
                          alt={post.author.name}
                        />
                        <AvatarFallback className="bg-linear-to-br from-cyan-500 to-cyan-600 text-white text-[10px] font-bold">
                          {post.author.name[0]}
                        </AvatarFallback>
                      </Avatar>
                      <span className="text-xs text-white/70 truncate">{post.author.name}</span>
                    </div>

                    <div className="flex items-center gap-1 text-xs text-white/50">
                      <Clock className="h-3.5 w-3.5" />
                      <span>{post.readTime}</span>
                    </div>
                  </div>
                </div>
              </Card>
            </Link>
          ))}
        </div>

        {/* Load More Button */}
        <div className="flex justify-center mt-12">
          <Button className="h-12 gap-2 rounded-xl bg-linear-to-r from-cyan-500 to-cyan-600 px-8 font-medium text-white shadow-lg shadow-cyan-500/25 transition-all duration-300 hover:shadow-cyan-500/40 hover:scale-[1.02]">
            بیشتر ببینید
          </Button>
        </div>
      </div>
    </main>
  );
}
