import Image from "next/image";
import Link from "next/link";
import { formatDate, type ArticleMeta } from "@/lib/content";
import { photoFor } from "@/lib/images";

export function PostList({ posts }: { posts: ArticleMeta[] }) {
  return (
    <div className="posts">
      {posts.map((p) => {
        const img = photoFor(p.image);
        return (
          <article key={p.slug} className="post">
            {img && (
              <Link href={`/artikelen/${p.slug}/`} className="post__img" tabIndex={-1} aria-hidden="true">
                <Image src={img.src} alt="" width={img.width} height={img.height} sizes="(max-width: 640px) 100vw, (max-width: 1080px) 50vw, 380px" />
              </Link>
            )}
            <h3><Link href={`/artikelen/${p.slug}/`}>{p.title}</Link></h3>
            <p>{p.description}</p>
            <p className="post__meta">
              <time dateTime={p.date}>{formatDate(p.date)}</time>
              <span>{p.minutes} min lezen</span>
            </p>
          </article>
        );
      })}
    </div>
  );
}
