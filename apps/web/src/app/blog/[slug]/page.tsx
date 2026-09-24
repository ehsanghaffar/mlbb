import type { Metadata } from "next";
import Image from "next/image";
import { Button } from "@mlbb/ui/components/button";
import { Avatar, AvatarFallback, AvatarImage } from "@mlbb/ui/components/avatar";
import { Card, CardContent } from "@mlbb/ui/components/card";
import { Clock, ArrowRight } from "lucide-react";
import Link from "next/link";
import { ArticleSchemaPost, BreadcrumbSchema } from "@/components/seo/structured-data";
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
  return posts.map((post) => ({ slug: post.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPostBySlug(slug);

  if (!post) {
    return {
      title: "پست یافت نشد | MLBB Hub",
      description: "پست درخواست شده وجود ندارد.",
    };
  }

  const title = `${post.title} | MLBB Hub`;
  const description = post.content.slice(0, 160);
  const canonicalUrl = `https://mlbbhub.ir/blog/${slug}`;
  const postImage = post.image || "https://mlbbhub.ir/blog-og-image.jpeg";

  return {
    title,
    description,
    alternates: { canonical: canonicalUrl },
    openGraph: {
      type: "article",
      title,
      description,
      url: canonicalUrl,
      siteName: "MLBB Hub",
      images: [{ url: postImage, width: 1200, height: 630, alt: post.title }],
      locale: "fa_IR",
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [postImage],
    },
    robots: { index: true, follow: true },
  };
}

export default async function BlogPostPage({ params }: Props) {
  const { slug } = await params;
  const post = await getPostBySlug(slug);

  if (!post) {
    return (
      <main className="flex-1 min-h-screen bg-background">
        <div className="max-w-350 mx-auto px-4 lg:px-8 py-12 text-center">
          <h1 className="text-3xl font-bold text-white mb-4">پست یافت نشد</h1>
          <p className="text-slate-400">پست درخواست شده وجود ندارد یا منتشر نشده است.</p>
          <Link href="/blog" className="mt-6 inline-block text-cyan-400 hover:text-cyan-300">
            بازگشت به وبلاگ
          </Link>
        </div>
      </main>
    );
  }

  const relatedPosts = await getRelatedPosts(post.slug);
  const breadcrumbs = [
    { name: "خانه", url: "https://mlbbhub.ir" },
    { name: "وبلاگ", url: "https://mlbbhub.ir/blog" },
    { name: post.title, url: `https://mlbbhub.ir/blog/${slug}` },
  ];

  return (
    <>
      <ArticleSchemaPost post={post} />
      <BreadcrumbSchema items={breadcrumbs} />

      <main className="flex-1 min-h-screen bg-background">
        <article className="max-w-350 mx-auto px-4 lg:px-8 py-12">
          <header className="mb-8">
            <div className="flex items-center gap-2 text-sm text-slate-400 mb-4">
              <Clock className="size-4" />
              <time dateTime={post.date}>{new Date(post.date).toLocaleDateString("fa-IR")}</time>
              <span className="mx-2">·</span>
              <span>{post.readingTime} دقیقه خواندن</span>
            </div>
            <h1 className="text-3xl lg:text-4xl font-bold text-white leading-tight mb-4">{post.title}</h1>
            <p className="text-lg text-slate-300 leading-relaxed max-w-2xl">{post.excerpt}</p>
          </header>

          {post.image && (
            <figure className="mb-8">
              <Image
                src={post.image}
                alt={post.title}
                width={800}
                height={450}
                className="rounded-2xl w-full object-cover"
                priority
              />
            </figure>
          )}

          <div className="prose prose-invert prose-lg max-w-none">
            <div dangerouslySetInnerHTML={{ __html: post.content }} />
          </div>

          {post.tags && post.tags.length > 0 && (
            <div className="mt-8 flex flex-wrap gap-2">
              {post.tags.map((tag) => (
                <span
                  key={tag}
                  className="px-3 py-1 text-sm bg-white/5 border border-white/10 rounded-full text-slate-300 hover:text-white hover:border-white/20 transition-colors"
                >
                  {tag}
                </span>
              ))}
            </div>
          )}

          <hr className="my-8 border-white/10" />

          <div className="flex items-center gap-4">
            <Avatar className="h-10 w-10">
              <AvatarImage src={post.author.image || undefined} alt={post.author.name} />
              <AvatarFallback className="bg-cyan-500/20 text-cyan-400">
                {post.author.name.charAt(0).toUpperCase()}
              </AvatarFallback>
            </Avatar>
            <div>
              <p className="font-semibold text-white">{post.author.name}</p>
              <p className="text-sm text-slate-400">نویسنده</p>
            </div>
          </div>

          {relatedPosts.length > 0 && (
            <section className="mt-12">
              <h2 className="text-xl font-bold text-white mb-6">مطالب مرتبط</h2>
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {relatedPosts.map((related) => (
                  <Link
                    key={related.slug}
                    href={`/blog/${related.slug}`}
                    className="group border border-white/10 bg-white/3 p-4 rounded-xl hover:border-cyan-500/30 hover:bg-white/5 transition-colors"
                  >
                    <h3 className="font-semibold text-white group-hover:text-cyan-400 transition-colors mb-2">
                      {related.title}
                    </h3>
                    <p className="text-sm text-slate-400 line-clamp-2">{related.excerpt}</p>
                  </Link>
                ))}
              </div>
            </section>
          )}
        </article>
      </main>
    </>
  );
}