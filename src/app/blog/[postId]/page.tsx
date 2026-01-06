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
    <main className="min-h-screen bg-background py-8 lg:py-12">
      <div className="max-w-4xl mx-auto px-4 lg:px-8">
        {/* Back Button */}
        <Link href="/blog" className="inline-flex items-center gap-2 text-primary hover:text-primary/80 mb-8 transition-colors">
          <ArrowRight className="h-4 w-4 rtl:rotate-180" />
          <span>بازگشت به وبلاگ</span>
        </Link>

        {/* Post Header */}
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-4">
            <span className="px-3 py-1 bg-primary/20 text-primary text-sm font-semibold rounded-full">
              {post.category}
            </span>
            <span className="text-sm text-muted-foreground">{post.date}</span>
          </div>

          <h1 className="text-4xl lg:text-5xl font-bold text-foreground mb-4 text-balance">
            {post.title}
          </h1>

          <p className="text-lg text-muted-foreground mb-8 text-pretty">
            {post.excerpt}
          </p>

          {/* Meta Info */}
          <div className="flex flex-wrap items-center gap-6 pb-8 border-b border-white/10">
            {/* Author */}
            <div className="flex items-center gap-3">
              <Avatar className="h-12 w-12">
                <AvatarImage src={post.author.image || "/placeholder.svg"} alt={post.author.name} />
                <AvatarFallback className="bg-linear-to-br from-cyan-600 to-cyan-900 text-white">
                  {post.author.name[0]}
                </AvatarFallback>
              </Avatar>
              <div>
                <p className="font-semibold text-foreground">{post.author.name}</p>
                <p className="text-xs text-muted-foreground">{post.author.role}</p>
              </div>
            </div>

            {/* Read Time */}
            <div className="flex items-center gap-2 text-muted-foreground text-sm">
              <Clock className="h-4 w-4" />
              <span>{post.readTime}</span>
            </div>

            {/* Share */}
            <Button variant="outline" size="sm" className="border-white/10 hover:bg-white/5">
              <Share2 className="h-4 w-4 me-2" />
              اشتراک
            </Button>
          </div>
        </div>

        {/* Featured Image */}
        <div className="mb-12 overflow-hidden rounded-lg shadow-soft-lg">
          <img
            src={post.image || "/placeholder.svg"}
            alt={post.title}
            className="w-full h-96 object-cover"
          />
        </div>

        {/* Post Content */}
        <div className="grid lg:grid-cols-4 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-3">
            <Card className="border-white/10 bg-linear-to-br from-charcoal to-charcoal shadow-soft">
              <CardContent className="prose prose-invert max-w-none p-8">
                <div
                  dangerouslySetInnerHTML={{ __html: post.content }}
                  className="space-y-6 text-foreground leading-relaxed"
                />

                <style>{`
                  .prose-invert h2 {
                    font-size: 1.875rem;
                    font-weight: bold;
                    color: var(--teal);
                    margin-top: 2rem;
                    margin-bottom: 1rem;
                  }
                  .prose-invert p {
                    color: var(--foreground);
                    line-height: 1.75;
                  }
                `}</style>
              </CardContent>
            </Card>

            {/* Tags */}
            <div className="mt-8 pt-8 border-t border-white/10">
              <h3 className="text-sm font-semibold text-foreground mb-4">برچسب‌ها:</h3>
              <div className="flex flex-wrap gap-2">
                {post.tags.map((tag: string) => (
                  <Link key={tag} href={`/blog?tag=${tag}`}>
                    <Button variant="outline" size="sm" className="border-white/10 hover:bg-white/5 rounded-full text-xs">
                      {tag}
                    </Button>
                  </Link>
                ))}
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <div className="lg:col-span-1 space-y-6">
            {/* Author Card */}
            <Card className="border-white/10 bg-linear-to-br from-charcoal to-charcoal shadow-soft overflow-hidden">
              <CardContent className="p-6">
                <div className="text-center mb-4">
                  <Avatar className="h-16 w-16 mx-auto mb-4">
                    <AvatarImage src={post.author.image || "/placeholder.svg"} alt={post.author.name} />
                    <AvatarFallback className="bg-linear-to-br from-cyan-600 to-cyan-900 text-white text-lg">
                      {post.author.name[0]}
                    </AvatarFallback>
                  </Avatar>
                  <h3 className="font-bold text-foreground">{post.author.name}</h3>
                  <p className="text-xs text-muted-foreground mt-1">{post.author.role}</p>
                </div>

                <p className="text-sm text-muted-foreground mb-6 text-center">
                  {post.author.bio}
                </p>

                <Button className="w-full bg-primary hover:bg-primary/80 text-primary-foreground rounded-lg text-sm">
                  پیگیری کنید
                </Button>
              </CardContent>
            </Card>

            {/* Newsletter Signup */}
            <Card className="border-white/10 bg-linear-to-br from-charcoal to-charcoal shadow-soft">
              <CardContent className="p-6">
                <h4 className="font-bold text-foreground mb-3">نوشته‌های جدید</h4>
                <p className="text-xs text-muted-foreground mb-4">
                  درآگاه‌تر بمانید و جدیدترین راهنماها را اول دریافت کنید.
                </p>
                <div className="space-y-3">
                  <input
                    type="email"
                    placeholder="ایمیل شما"
                    className="w-full h-9 px-3 text-sm bg-white/5 border border-white/10 hover:bg-white/10 hover:border-white/20 transition-colors rounded-lg text-foreground placeholder:text-muted-foreground"
                    dir="rtl"
                  />
                  <Button className="w-full bg-primary hover:bg-primary/80 text-primary-foreground rounded-lg text-sm">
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
