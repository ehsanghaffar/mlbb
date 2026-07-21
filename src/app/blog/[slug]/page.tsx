import type { Metadata } from "next";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Card, CardContent } from "@/components/ui/card";
import { Clock, Share2, ArrowRight } from "lucide-react";
import Link from "next/link";
import { ArticleSchema, BreadcrumbSchema } from "@/components/seo/structured-data";
import {
  getPostBySlug,
  getAllPosts,
  getRelatedPosts,
} from "@/lib/blog";

type Props = {
  params: Promise<{ slug: string }>;
};

export async function generateStaticParams() {
  const posts = await getAllPosts({ published: true });
  return posts.map((post) => ({
    slug: post.slug,
  }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPostBySlug(slug);

  if (!post) {
    return {
      title: "پست یافت نشد | MLBB Hub",
      description: "صفحه مورد نظر یافت نشد",
    };
  }

  const canonicalUrl = `https://mlbbhub.ir/blog/${post.slug}`;

  return {
    title: `${post.title} | وبلاگ MLBB Hub`,
    description: post.excerpt,
    keywords: [...post.tags, "موبایل لجندز", "MLBB", "Mobile Legends guide", post.category],
    alternates: {
      canonical: canonicalUrl,
    },
    openGraph: {
      type: "article",
      title: post.title,
      description: post.excerpt,
      url: canonicalUrl,
      siteName: "MLBB Hub",
      images: [
        {
          url: post.image.startsWith("http") ? post.image : `https://mlbbhub.ir${post.image}`,
          width: 1200,
          height: 630,
          alt: post.title,
        },
      ],
      locale: "fa_IR",
      publishedTime: post.date,
      authors: [post.author.name],
      section: post.category,
      tags: post.tags,
    },
    twitter: {
      card: "summary_large_image",
      title: post.title,
      description: post.excerpt,
      images: [post.image.startsWith("http") ? post.image : `https://mlbbhub.ir${post.image}`],
    },
    authors: [{ name: post.author.name }],
  };
}

export default async function BlogPostPage({ params }: Props) {
  const { slug } = await params;
  const post = await getPostBySlug(slug);
  const relatedPosts = await getRelatedPosts(slug, 3);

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
    );
  }

  const breadcrumbs = [
    { name: "خانه", url: "https://mlbbhub.ir" },
    { name: "وبلاگ", url: "https://mlbbhub.ir/blog" },
    { name: post.title, url: `https://mlbbhub.ir/blog/${post.slug}` },
  ];

  return (
    <>
      {/* Structured Data for SEO */}
      <ArticleSchema
        title={post.title}
        description={post.excerpt}
        image={post.image}
        datePublished={post.date}
        author={post.author.name}
        url={`https://mlbbhub.ir/blog/${post.slug}`}
        category={post.category}
      />
      <BreadcrumbSchema items={breadcrumbs} />

      <main className="min-h-screen bg-background py-8 lg:py-12 relative overflow-hidden">
        {/* Background Effects */}
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          <div className="absolute left-1/4 top-0 h-96 w-96 rounded-full bg-cyan-500/5 blur-[150px]" />
          <div className="absolute right-1/4 bottom-0 h-96 w-96 rounded-full bg-purple-500/5 blur-[150px]" />
        </div>

        <div className="relative max-w-4xl mx-auto px-4 lg:px-8">
          {/* Header */}
          <header className="mb-8 lg:mb-12">
            {/* Breadcrumbs */}
            <nav className="flex items-center gap-2 text-sm text-white/50 mb-6 flex-row-reverse">
              {breadcrumbs.map((crumb, idx) => (
                <div key={crumb.url} className="flex items-center gap-2 flex-row-reverse">
                  {idx > 0 && <span>/</span>}
                  {idx === breadcrumbs.length - 1 ? (
                    <span className="text-white">{crumb.name}</span>
                  ) : (
                    <Link href={crumb.url} className="hover:text-white transition-colors">
                      {crumb.name}
                    </Link>
                  )}
                </div>
              ))}
            </nav>

            {/* Title & Meta */}
            <h1 className="text-3xl lg:text-4xl font-black text-white leading-tight mb-4">{post.title}</h1>

            <div className="flex flex-wrap items-center gap-4 text-sm text-white/60 mb-6">
              <div className="flex items-center gap-3">
                <Avatar className="h-10 w-10">
                  <AvatarImage src={post.author.image} />
                  <AvatarFallback>{post.author.name.charAt(0)}</AvatarFallback>
                </Avatar>
                <div>
                  <p className="font-semibold text-white">{post.author.name}</p>
                  <p className="text-xs text-white/50">{post.author.role}</p>
                </div>
              </div>

              <span>•</span>

              <div className="flex items-center gap-2">
                <span>{post.date}</span>
              </div>

              <span>•</span>

              <div className="flex items-center gap-2">
                <Clock className="h-4 w-4" />
                <span>{post.readingTime}</span>
              </div>
            </div>

            {/* Tags */}
            <div className="flex flex-wrap gap-2 mb-8">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-cyan-500/30 bg-cyan-500/10 px-3 py-1.5 text-xs font-semibold text-cyan-400">
                {post.category}
              </span>
              {post.tags.map((tag) => (
                <span
                  key={tag}
                  className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/5 px-3 py-1.5 text-xs font-semibold text-white/70"
                >
                  {tag}
                </span>
              ))}
            </div>
          </header>

          {/* Featured Image */}
          <div className="mb-8 lg:mb-12 rounded-2xl overflow-hidden border border-white/10">
            <Image
              src={post.image}
              alt={post.title}
              width={800}
              height={450}
              className="w-full h-auto"
              priority
            />
          </div>

          {/* Content */}
          <article
            className="prose prose-invert max-w-none mb-12 [&_h2]:mt-8 [&_h2]:mb-4 [&_h2]:text-2xl [&_h2]:font-bold [&_h2]:text-white [&_h3]:mt-6 [&_h3]:mb-3 [&_h3]:text-xl [&_h3]:font-semibold [&_h3]:text-white [&_p]:text-white/70 [&_p]:leading-7 [&_p]:mb-4 [&_ul]:list-disc [&_ul]:list-inside [&_ul]:mb-4 [&_li]:text-white/70 [&_li]:mb-2 [&_a]:text-cyan-400 [&_a]:hover:text-cyan-300 [&_code]:bg-white/10 [&_code]:px-2 [&_code]:py-1 [&_code]:rounded [&_code]:text-cyan-300 [&_pre]:bg-white/5 [&_pre]:border [&_pre]:border-white/10 [&_pre]:rounded-lg [&_pre]:p-4 [&_pre]:overflow-x-auto [&_blockquote]:border-r-4 [&_blockquote]:border-cyan-500 [&_blockquote]:pr-4 [&_blockquote]:text-white/60"
            dangerouslySetInnerHTML={{ __html: post.contentHtml }}
          />

          {/* Author Bio */}
          <Card className="mb-12 border border-white/10 bg-white/5 backdrop-blur-sm">
            <CardContent className="pt-6">
              <div className="flex gap-4">
                <Avatar className="h-16 w-16">
                  <AvatarImage src={post.author.image} />
                  <AvatarFallback>{post.author.name.charAt(0)}</AvatarFallback>
                </Avatar>

                <div className="flex-1">
                  <h3 className="font-bold text-white mb-1">{post.author.name}</h3>
                  <p className="text-sm text-white/50 mb-2">{post.author.role}</p>
                  {post.author.bio && (
                    <p className="text-sm text-white/60">{post.author.bio}</p>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Related Posts */}
          {relatedPosts.length > 0 && (
            <section>
              <h2 className="text-2xl font-bold text-white mb-6">مقالات مرتبط</h2>

              <div className="grid md:grid-cols-3 gap-6">
                {relatedPosts.map((relatedPost) => (
                  <Link key={relatedPost.slug} href={`/blog/${relatedPost.slug}`}>
                    <Card className="group h-full overflow-hidden rounded-2xl border border-white/10 bg-white/5 backdrop-blur-sm transition-all duration-300 hover:border-cyan-500/30 hover:shadow-lg hover:shadow-cyan-500/10 flex flex-col">
                      {/* Image */}
                      <div className="h-40 overflow-hidden">
                        <Image
                          src={relatedPost.image || "/placeholder.svg"}
                          alt={relatedPost.title}
                          width={300}
                          height={200}
                          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
                        />
                      </div>

                      {/* Content */}
                      <div className="p-4 flex flex-col flex-1">
                        <h3 className="font-bold text-white mb-2 line-clamp-2 group-hover:text-cyan-300 transition-colors text-sm">
                          {relatedPost.title}
                        </h3>

                        <div className="flex items-center gap-2 text-xs text-white/50 mt-auto">
                          <span>{relatedPost.date}</span>
                          <span>•</span>
                          <span>{relatedPost.readingTime}</span>
                        </div>
                      </div>
                    </Card>
                  </Link>
                ))}
              </div>
            </section>
          )}

          {/* Back to Blog */}
          <div className="mt-12 pt-8 border-t border-white/10">
            <Link href="/blog">
              <Button className="bg-cyan-600 hover:bg-cyan-700 text-white rounded-lg inline-flex items-center gap-2">
                <ArrowRight className="h-4 w-4" />
                بازگشت به وبلاگ
              </Button>
            </Link>
          </div>
        </div>
      </main>
    </>
  );
}
