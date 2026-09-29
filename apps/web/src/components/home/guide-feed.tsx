import Image from "next/image";
import Link from "next/link";
import type { BlogPostMetadata } from "@mlbb/shared/blog";

function formatDate(value: string) {
  return new Date(value).toLocaleDateString("fa-IR", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

export function GuideFeed({ posts }: { posts: BlogPostMetadata[] }) {
  if (posts.length === 0) return null;

  return (
    <section aria-labelledby="guides-heading" className="dc-section">
      <div className="flex flex-wrap items-baseline justify-between gap-4">
        <h2
          id="guides-heading"
          className="text-2xl font-bold text-dc-sand"
        >
          آخرین راهنماها
        </h2>
        <Link
          href="/blog"
          className="text-sm font-semibold text-dc-amber underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-dc-amber"
        >
          همه مقالات
        </Link>
      </div>

      <ul className="mt-6 grid gap-x-10 gap-y-8 sm:grid-cols-2 lg:grid-cols-3">
        {posts.map((post) => (
          <li key={post.slug}>
            <article>
              <Link
                href={`/blog/${post.slug}`}
                className="group block focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-dc-amber"
              >
                {post.image ? (
                  <span className="relative block aspect-video overflow-hidden border border-dc-line bg-dc-raised">
                    <Image
                      src={post.image}
                      alt=""
                      fill
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                      className="object-cover"
                    />
                  </span>
                ) : null}

                <h3 className="mt-4 text-base leading-8 font-semibold text-dc-sand transition-colors group-hover:text-dc-amber">
                  {post.title}
                </h3>
                <p className="mt-2 text-sm leading-7 text-dc-muted">
                  {post.excerpt}
                </p>
                <p className="mt-3 text-xs text-dc-muted/80 tabular-nums">
                  {formatDate(post.date)} · {post.readingTime}
                </p>
              </Link>
            </article>
          </li>
        ))}
      </ul>
    </section>
  );
}
