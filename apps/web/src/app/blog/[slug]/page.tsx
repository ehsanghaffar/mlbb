import type { Metadata } from "next";
import Image from "next/image";
import { Avatar, AvatarFallback, AvatarImage } from "@mlbb/ui/components/avatar";
import { Clock } from "lucide-react";
import Link from "next/link";
import { ArticleSchemaPost, BreadcrumbSchema } from "@/components/seo/structured-data";
import { getPostBySlug, getAllPosts, getRelatedPosts } from "@/lib/blog";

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

      <main className="relative min-h-screen overflow-hidden bg-background py-8 lg:py-12">
        <div className="relative mx-auto max-w-4xl px-4 lg:px-8">
          <header className="mb-8 lg:mb-12">
            {/* Breadcrumbs */}
            <nav className="mb-6 flex flex-row-reverse items-center gap-2 overflow-x-auto text-sm text-white/50">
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
            <h1 className="mb-4 text-3xl font-black leading-tight text-white sm:text-4xl">{post.title}</h1>

            <div className="mb-6 flex flex-wrap items-center gap-4 text-sm text-white/60">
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
            <div className="mb-8 flex flex-wrap gap-2">
              <span className="inline-flex items-center border-s-2 border-cyan-bright bg-cyan-500/10 px-3 py-1.5 text-xs font-semibold text-cyan-300">
                {post.category}
              </span>
              {post.tags.map((tag) => (
                <span
                  key={tag}
                  className="inline-flex items-center border-s-2 border-white/20 bg-white/5 px-3 py-1.5 text-xs font-semibold text-white/70"
                >
                  {tag}
                </span>
              ))}
            </div>
          </header>

          <div className="mb-8 overflow-hidden border border-white/10 lg:mb-12">
            <Image src={post.image} alt={post.title} width={800} height={450} className="w-full h-auto" priority />
          </div>

          <article
            className="prose prose-invert mb-12 max-w-none [&_h2]:mb-4 [&_h2]:mt-8 [&_h2]:text-2xl [&_h2]:font-bold [&_h2]:text-white [&_h3]:mb-3 [&_h3]:mt-6 [&_h3]:text-xl [&_h3]:font-semibold [&_h3]:text-white [&_p]:mb-4 [&_p]:leading-8 [&_p]:text-white/70 [&_ul]:mb-4 [&_ul]:list-inside [&_ul]:list-disc [&_li]:mb-2 [&_li]:text-white/70 [&_a]:text-cyan-300 [&_a]:hover:text-cyan-200 [&_code]:rounded [&_code]:bg-white/10 [&_code]:px-2 [&_code]:py-1 [&_code]:text-cyan-300 [&_pre]:overflow-x-auto [&_pre]:rounded-md [&_pre]:border [&_pre]:border-white/10 [&_pre]:bg-white/5 [&_pre]:p-4 [&_blockquote]:border-e-4 [&_blockquote]:border-cyan-bright [&_blockquote]:pe-4 [&_blockquote]:text-white/60"
            dangerouslySetInnerHTML={{ __html: post.contentHtml }}
          />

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
              <AvatarFallback className="bg-cyan-500/20 text-cyan-400">{post.author.name.charAt(0).toUpperCase()}</AvatarFallback>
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
                    <h3 className="font-semibold text-white group-hover:text-cyan-400 transition-colors mb-2">{related.title}</h3>
                    <p className="text-sm text-slate-400 line-clamp-2">{related.excerpt}</p>
                  </Link>
                ))}
              </div>
            </section>
          )}
        </div>
      </main>
    </>
  );
}
