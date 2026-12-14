import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PostList } from "@/components/PostList";
import { getArticles } from "@/lib/content";
import { clusterBySlug, clusters } from "@/lib/site";

type Params = { params: Promise<{ cluster: string }> };

export function generateStaticParams() {
  return clusters.map((c) => ({ cluster: c.slug }));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const c = clusterBySlug((await params).cluster);
  if (!c) return {};
  return { title: c.title, description: c.intro, alternates: { canonical: `/onderwerpen/${c.slug}/` } };
}

export default async function ClusterPage({ params }: Params) {
  const c = clusterBySlug((await params).cluster);
  if (!c) notFound();
  const posts = getArticles().filter((a) => a.cluster === c.slug);
  return (
    <>
      <header className="page-head">
        <div className="wrap">
          <h1>{c.title}</h1>
          <p>{c.intro}</p>
        </div>
      </header>
      <section className="section section--steel">
        <div className="wrap">
          {posts.length > 0 ? (
            <PostList posts={posts} />
          ) : (
            <p>De eerste artikelen in dit onderwerp verschijnen binnenkort.</p>
          )}
        </div>
      </section>
    </>
  );
}
