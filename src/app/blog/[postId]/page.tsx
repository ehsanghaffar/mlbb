import { Button } from "@/components/ui/button"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Card, CardContent } from "@/components/ui/card"
import { Clock,Share2, ArrowRight } from 'lucide-react'
import Link from "next/link"

// Mock blog post data
const blogPostsData: Record<string, any> = {
  "1": {
    id: "1",
    title: "استراتژی‌های برتر برای رنک بالاتر",
    excerpt: "یاد بگیرید چگونه می‌توانید با تاکتیک‌های صحیح و انتخاب هیرو مناسب به رنک بالاتر برسید.",
    author: {
      name: "احمد کاویانی",
      role: "Pro Player & Coach",
      image: "/gaming-avatar-1.jpg",
      bio: "یک بازیکن حرفه‌ای و مربی با بیش از 5 سال تجربه در Mobile Legends.",
    },
    date: "۱۴۰۲/۱۰/۲۵",
    readTime: "۸ دقیقه",
    category: "استراتژی",
    image: "/mlbb-strategy-guide.jpg",
    tags: ["استراتژی", "رنک", "تاکتیک"],
    content: `
      <h2>مقدمه</h2>
      <p>رنک بالا رفتن در Mobile Legends نیاز به درک عمیق از بازی، انتخاب هیروی صحیح و تاکتیک‌های تیمی دارد. در این راهنمای جامع، تمام نکاتی را که برای رسیدن به رنک بالاتر نیاز دارید، خواهید یافت.</p>

      <h2>1. انتخاب هیروی صحیح</h2>
      <p>اولین و مهم‌ترین قدم، انتخاب هیروی است که با آن احساس راحتی داشته باشید. به جای اینکه هر هفته یک هیروی جدید یاد بگیرید، بهتر است روی ۲-۳ هیرو متمرکز شوید و آن‌ها را کاملاً بشناسید.</p>

      <h2>2. موقعیت‌یابی صحیح</h2>
      <p>نوجوانیت (positioning) یکی از مهم‌ترین مهارت‌های بازی است. همیشه تلاش کنید که در جنگ، جایی ایمن پیدا کنید که از تیم‌تان حمایت کنید.</p>

      <h2>3. مدیریت منابع</h2>
      <p>درک اینکه چه زمانی باید تیم را ترک کنید یا بجای آن فرم کاری بکنید، برای پیروزی بسیار مهم است.</p>

      <h2>نتیجه‌گیری</h2>
      <p>با تمرکز روی این نکات و تمرین منظم، شما می‌توانید به رنک‌های بالاتر برسید. یاد داشته باشید که هر بازی یک فرصت برای یادگیری است!</p>
    `,
  },
}

export const metadata = {
  title: "پست وبلاگ | MLBB Hub",
  description: "خوانش کامل پست وبلاگ MLBB Hub",
}

export default async function BlogPostPage({ params }: { params: { postId: string } }) {
  const postParams = await params

  const post = blogPostsData[postParams.postId]

  if (!post) {
    return (
      <main className="min-h-screen bg-background py-12">
        <div className="max-w-3xl mx-auto px-4 lg:px-8 text-center">
          <h1 className="text-3xl font-bold text-foreground mb-4">پست یافت نشد</h1>
          <p className="text-muted-foreground mb-8">متاسفانه این پست وجود ندارد.</p>
          <Link href="/blog">
            <Button className="bg-primary hover:bg-primary/80 text-primary-foreground rounded-lg">
              بازگشت به وبلاگ
            </Button>
          </Link>
        </div>
      </main>
    )
  }

  return (
    <main className="min-h-screen bg-background py-8 lg:py-12 relative overflow-hidden">
      {/* Background Effects */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute left-1/4 top-0 h-96 w-96 rounded-full bg-cyan-500/5 blur-[150px]" />
        <div className="absolute right-1/4 bottom-0 h-96 w-96 rounded-full bg-purple-500/5 blur-[150px]" />
      </div>

      <div className="relative max-w-4xl mx-auto px-4 lg:px-8">
        {/* Back Button */}
        <Link
          href="/blog"
          className="group mb-8 inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-4 py-2 text-sm text-white/80 backdrop-blur-sm transition-all hover:border-cyan-500/30 hover:bg-cyan-500/10 hover:text-cyan-400"
        >
          <ArrowRight className="h-4 w-4 transition-transform group-hover:-translate-x-1 rtl:rotate-180 rtl:group-hover:translate-x-1" />
          <span>بازگشت به وبلاگ</span>
        </Link>

        {/* Post Header */}
        <div className="mb-8 rounded-2xl border border-white/10 bg-linear-to-br from-slate-900/90 to-slate-900/50 p-6 lg:p-8 backdrop-blur-xl">
          <div className="flex items-center gap-3 mb-4">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-cyan-500/30 bg-cyan-500/10 px-3 py-1.5 text-sm font-semibold text-cyan-400">
              {post.category}
            </span>
            <span className="text-sm text-white/50">{post.date}</span>
          </div>

          <h1 className="text-3xl lg:text-4xl font-black text-white mb-4">
            {post.title}
          </h1>

          <p className="text-lg text-white/60 mb-8 leading-relaxed">
            {post.excerpt}
          </p>

          {/* Meta Info */}
          <div className="flex flex-wrap items-center gap-6 pt-6 border-t border-white/10">
            {/* Author */}
            <div className="flex items-center gap-3">
              <Avatar className="h-11 w-11 ring-2 ring-cyan-500/20">
                <AvatarImage src={post.author.image || "/placeholder.svg"} alt={post.author.name} />
                <AvatarFallback className="bg-linear-to-br from-cyan-500 to-cyan-600 text-white font-bold">
                  {post.author.name[0]}
                </AvatarFallback>
              </Avatar>
              <div>
                <p className="font-semibold text-white">{post.author.name}</p>
                <p className="text-xs text-white/50">{post.author.role}</p>
              </div>
            </div>

            {/* Read Time */}
            <div className="flex items-center gap-2 text-white/60 text-sm">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/5">
                <Clock className="h-4 w-4" />
              </div>
              <span>{post.readTime}</span>
            </div>

            {/* Share */}
            <Button variant="outline" size="sm" className="rounded-xl border-white/10 bg-white/5 hover:border-white/20 hover:bg-white/10">
              <Share2 className="h-4 w-4 me-2" />
              اشتراک
            </Button>
          </div>
        </div>

        {/* Featured Image */}
        <div className="mb-10 overflow-hidden rounded-2xl border border-white/10">
          <img
            src={post.image || "/placeholder.svg"}
            alt={post.title}
            className="w-full h-80 lg:h-96 object-cover"
          />
        </div>

        {/* Post Content */}
        <div className="grid lg:grid-cols-4 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-3">
            <Card className="overflow-hidden rounded-2xl border border-white/10 bg-white/5 backdrop-blur-sm">
              <CardContent className="prose prose-invert max-w-none p-6 lg:p-8">
                <div
                  dangerouslySetInnerHTML={{ __html: post.content }}
                  className="space-y-6 text-white/80 leading-relaxed"
                />

                <style>{`
                  .prose-invert h2 {
                    font-size: 1.5rem;
                    font-weight: bold;
                    color: rgb(34 211 238);
                    margin-top: 2rem;
                    margin-bottom: 1rem;
                  }
                  .prose-invert p {
                    color: rgba(255, 255, 255, 0.8);
                    line-height: 1.8;
                  }
                `}</style>
              </CardContent>
            </Card>

            {/* Tags */}
            <div className="mt-8 pt-8 border-t border-white/10">
              <h3 className="text-sm font-semibold text-white mb-4">برچسب‌ها:</h3>
              <div className="flex flex-wrap gap-2">
                {post.tags.map((tag: string) => (
                  <Link key={tag} href={`/blog?tag=${tag}`}>
                    <Button
                      variant="outline"
                      size="sm"
                      className="rounded-full border-white/10 bg-white/5 text-xs text-white/70 hover:border-cyan-500/30 hover:bg-cyan-500/10 hover:text-cyan-400"
                    >
                      #{tag}
                    </Button>
                  </Link>
                ))}
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <div className="lg:col-span-1 space-y-6">
            {/* Author Card */}
            <Card className="overflow-hidden rounded-2xl border border-white/10 bg-white/5 backdrop-blur-sm">
              <CardContent className="p-6">
                <div className="text-center mb-4">
                  <Avatar className="h-16 w-16 mx-auto mb-4 ring-2 ring-cyan-500/20">
                    <AvatarImage src={post.author.image || "/placeholder.svg"} alt={post.author.name} />
                    <AvatarFallback className="bg-linear-to-br from-cyan-500 to-cyan-600 text-white text-lg font-bold">
                      {post.author.name[0]}
                    </AvatarFallback>
                  </Avatar>
                  <h3 className="font-bold text-white">{post.author.name}</h3>
                  <p className="text-xs text-white/50 mt-1">{post.author.role}</p>
                </div>

                <p className="text-sm text-white/60 mb-6 text-center leading-relaxed">
                  {post.author.bio}
                </p>

                <Button className="w-full rounded-xl bg-linear-to-r from-cyan-500 to-cyan-600 text-sm font-medium text-white shadow-lg shadow-cyan-500/20 transition-all hover:shadow-cyan-500/30">
                  پیگیری کنید
                </Button>
              </CardContent>
            </Card>

            {/* Newsletter Signup */}
            <Card className="overflow-hidden rounded-2xl border border-white/10 bg-white/5 backdrop-blur-sm">
              <CardContent className="p-6">
                <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-purple-500/10">
                  <span className="text-lg">✉️</span>
                </div>
                <h4 className="font-bold text-white mb-2">نوشته‌های جدید</h4>
                <p className="text-xs text-white/60 mb-4 leading-relaxed">
                  درآگاه‌تر بمانید و جدیدترین راهنماها را اول دریافت کنید.
                </p>
                <div className="space-y-3">
                  <input
                    type="email"
                    placeholder="ایمیل شما"
                    className="w-full h-10 rounded-xl border border-white/10 bg-white/5 px-4 text-sm text-white transition-all placeholder:text-white/40 hover:border-white/20 hover:bg-white/10 focus:border-purple-500/50 focus:outline-none focus:ring-1 focus:ring-purple-500/20"
                    dir="rtl"
                  />
                  <Button className="w-full rounded-xl bg-linear-to-r from-purple-500 to-purple-600 text-sm font-medium text-white shadow-lg shadow-purple-500/20 transition-all hover:shadow-purple-500/30">
                    ثبت‌نام
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </main>
  )
}
