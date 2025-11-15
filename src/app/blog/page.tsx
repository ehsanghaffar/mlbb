import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Search, Clock, User } from "lucide-react";
import Link from "next/link";

// Mock blog posts data
const blogPosts = [
  {
    id: "1",
    title: "استراتژی‌های برتر برای رنکد بالا",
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
    tags: ["استراتژی", "رنکد", "تاکتیک"],
  },
  {
    id: "2",
    title: "معرفی هیروی جدید: نتان",
    excerpt: "تمام قابلیت‌ها و تریکاها برای بهترین عملکرد با نتان را در این راهنمای جامع بخوانید.",
    author: {
      name: "سارا محمدی",
      image: "/gaming-avatar-2.jpg",
    },
    date: "۱۴۰۲/۱۰/۲۰",
    readTime: "۱۲ دقیقه",
    category: "هیروها",
    image: "/mlbb-hero-natan.jpg",
    tags: ["نتان", "معرفی", "راهنمای"],
  },
  {
    id: "3",
    title: "بیلد آیتم بهینه برای هر نقش",
    excerpt: "کشف کنید کدام ترکیب آیتم‌ها برای هر نقش در تیم شما بهترین عملکرد دارند.",
    author: {
      name: "علی رضایی",
      image: "/gaming-avatar-3.jpg",
    },
    date: "۱۴۰۲/۱۰/۱۵",
    readTime: "۱۵ دقیقه",
    category: "بیلد",
    image: "/mlbb-item-builds.jpg",
    tags: ["آیتم", "بیلد", "نقش‌ها"],
  },
  {
    id: "4",
    title: "تحلیل متا فعلی: دسامبر ۱۴۰۲",
    excerpt: "بررسی کامل تیرلیست هیروها، هیروهای OP و استراتژی‌های بریندر جدید برای این ماه.",
    author: {
      name: "محسن احمدی",
      image: "/gaming-avatar-4.jpg",
    },
    date: "۱۴۰۲/۱۰/۱۰",
    readTime: "۲۰ دقیقه",
    category: "تحلیل متا",
    image: "/mlbb-meta-analysis.jpg",
    tags: ["متا", "تحلیل", "تیرلیست"],
  },
  {
    id: "5",
    title: "تکنیک‌های پیشرفته برای تیم‌ورک",
    excerpt: "یاد بگیرید چگونه با تیم خود بهتر هماهنگی کنید و بازی‌های تیمی را برنده شوید.",
    author: {
      name: "لیلا عباسی",
      image: "/gaming-avatar-5.jpg",
    },
    date: "۱۴۰۲/۱۰/۰۵",
    readTime: "۱۱ دقیقه",
    category: "تیم‌ورک",
    image: "/mlbb-teamwork.jpg",
    tags: ["تیم‌ورک", "تاکتیک", "هماهنگی"],
  },
];

export const metadata = {
  title: "وبلاگ | MLBB Hub",
  description: "آموزش و تحلیل Mobile Legends: Bang Bang",
};

export default function BlogPage() {
  const categories = ["همه", "استراتژی", "هیروها", "بیلد", "تحلیل متا", "تیم‌ورک"];

  return (
    <main className="min-h-screen bg-background py-8 lg:py-12">
      <div className="max-w-6xl mx-auto px-4 lg:px-8">
        {/* Header Section */}
        <div className="mb-12">
          <h1 className="text-4xl lg:text-5xl font-bold text-foreground mb-4 text-balance">
            وبلاگ MLBB Hub
          </h1>
          <p className="text-lg text-muted-foreground mb-8 text-pretty">
            جدیدترین راهنماها، استراتژی‌ها و تحلیل‌های بازی Mobile Legends: Bang Bang
          </p>

          {/* Search Bar */}
          <div className="relative max-w-md">
            <Input
              type="text"
              placeholder="جستجو در وبلاگ..."
              className="h-11 w-full px-4 pl-12 text-sm bg-white/5 border-white/10 hover:bg-white/10 hover:border-white/20 transition-colors rounded-lg"
              dir="rtl"
            />
            <div className="absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none">
              <Search className="h-5 w-5 text-muted-foreground" />
            </div>
          </div>
        </div>

        {/* Category Filter */}
        <div className="mb-8 flex flex-wrap gap-3">
          {categories.map((category) => (
            <Button
              key={category}
              variant={category === "همه" ? "default" : "outline"}
              className={`rounded-full text-sm ${
                category === "همه"
                  ? "bg-primary hover:bg-primary/80 text-primary-foreground"
                  : "border-white/10 hover:border-white/20 text-muted-foreground hover:text-foreground"
              }`}
            >
              {category}
            </Button>
          ))}
        </div>

        {/* Featured Post */}
        <Link href={`/blog/${blogPosts[0].id}`}>
          <Card className="relative overflow-hidden mb-12 border-white/10 bg-linear-to-br from-charcoal to-charcoal hover:border-primary/50 transition-colors shadow-soft-lg group cursor-pointer">
            <div className="absolute top-0 right-0 w-96 h-96 bg-primary/5 rounded-full blur-3xl" />

            <div className="grid md:grid-cols-3 gap-6 relative z-10">
              {/* Featured Image */}
              <div className="md:col-span-1 h-64 md:h-auto overflow-hidden rounded-lg md:rounded-none">
                <img
                  src={blogPosts[0].image || "/placeholder.svg"}
                  alt={blogPosts[0].title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
              </div>

              {/* Featured Content */}
              <div className="md:col-span-2 p-6 lg:p-8 flex flex-col justify-center">
                <div className="flex items-center gap-2 mb-3">
                  <span className="px-3 py-1 bg-primary/20 text-primary text-xs font-semibold rounded-full">
                    {blogPosts[0].category}
                  </span>
                  <span className="text-xs text-muted-foreground">ویژه</span>
                </div>

                <h2 className="text-2xl lg:text-3xl font-bold text-foreground mb-3 group-hover:text-primary transition-colors">
                  {blogPosts[0].title}
                </h2>

                <p className="text-muted-foreground mb-6 line-clamp-2 text-pretty">
                  {blogPosts[0].excerpt}
                </p>

                <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground border-t border-white/10 pt-6">
                  <div className="flex items-center gap-2">
                    <Avatar className="h-8 w-8">
                      <AvatarImage
                        src={blogPosts[0].author.image || "/placeholder.svg"}
                        alt={blogPosts[0].author.name}
                      />
                      <AvatarFallback className="bg-linear-to-br from-cyan-600 to-cyan-900 text-white text-xs">
                        {blogPosts[0].author.name[0]}
                      </AvatarFallback>
                    </Avatar>
                    <span>{blogPosts[0].author.name}</span>
                  </div>

                  <div className="flex items-center gap-1">
                    <Clock className="h-4 w-4" />
                    <span>{blogPosts[0].readTime}</span>
                  </div>

                  <span className="text-xs">{blogPosts[0].date}</span>
                </div>
              </div>
            </div>
          </Card>
        </Link>

        {/* Blog Posts Grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {blogPosts.slice(1).map((post) => (
            <Link key={post.id} href={`/blog/${post.id}`}>
              <Card className="relative overflow-hidden border-white/10 bg-linear-to-br from-charcoal to-charcoal hover:border-primary/50 transition-colors shadow-soft group cursor-pointer h-full flex flex-col">
                <div className="absolute top-0 right-0 w-40 h-40 bg-primary/5 rounded-full blur-3xl" />

                {/* Post Image */}
                <div className="relative z-10 h-48 overflow-hidden rounded-lg m-4 mb-0">
                  <img
                    src={post.image || "/placeholder.svg"}
                    alt={post.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                </div>

                {/* Post Content */}
                <div className="relative z-10 p-4 flex flex-col flex-1">
                  <div className="flex items-center gap-2 mb-3">
                    <span className="px-2 py-1 bg-primary/20 text-primary text-xs font-semibold rounded-full">
                      {post.category}
                    </span>
                  </div>

                  <h3 className="text-lg font-bold text-foreground mb-2 line-clamp-2 group-hover:text-primary transition-colors">
                    {post.title}
                  </h3>

                  <p className="text-sm text-muted-foreground mb-4 line-clamp-2 flex-1">
                    {post.excerpt}
                  </p>

                  {/* Meta Info */}
                  <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground border-t border-white/10 pt-3">
                    <div className="flex items-center gap-1.5">
                      <Avatar className="h-6 w-6">
                        <AvatarImage
                          src={post.author.image || "/placeholder.svg"}
                          alt={post.author.name}
                        />
                        <AvatarFallback className="bg-linear-to-br from-cyan-600 to-cyan-900 text-white text-xs">
                          {post.author.name[0]}
                        </AvatarFallback>
                      </Avatar>
                      <span className="truncate">{post.author.name}</span>
                    </div>

                    <div className="flex items-center gap-1">
                      <Clock className="h-3 w-3" />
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
          <Button className="h-11 px-6 bg-primary hover:bg-primary/80 text-primary-foreground rounded-lg font-medium transition-colors">
            بیشتر ببینید
          </Button>
        </div>
      </div>
    </main>
  );
}
