import Link from "next/link";
import { formatDate, type ArticleMeta } from "@/lib/content";
import { clusterBySlug } from "@/lib/site";

export function PostList({ posts }: { posts: ArticleMeta[] }) {
  return (
    <div className="posts">
      {posts.map((p) => (
        <article key={p.slug} className="post">
          <p className="post__cluster">{clusterBySlug(p.cluster)?.title}</p>
          <h3><Link href={`/artikelen/${p.slug}/`}>{p.title}</Link></h3>
          <p>{p.description}</p>
          <p className="post__meta">
            <time dateTime={p.date}>{formatDate(p.date)}</time>
            <span>{p.minutes} min lezen</span>
          </p>
        </article>
      ))}
    </div>
  );
}
