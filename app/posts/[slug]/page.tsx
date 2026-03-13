import { notFound } from "next/navigation";
import { SiteHeader } from "@/components/site-header";
import { getPostBySlug } from "@/lib/posts";

export const dynamic = "force-dynamic";

type PageProps = {
  params: Promise<{
    slug: string;
  }>;
};

export default async function PostDetailPage({ params }: PageProps) {
  const { slug } = await params;
  const post = await getPostBySlug(slug);

  if (!post) {
    notFound();
  }

  return (
    <>
      <SiteHeader />
      <main className="shell detail-layout">
        <aside className="detail-panel">
          <div className="eyebrow">{post.category}</div>
          <p className="hero-copy">{new Date(post.publishedAt).toLocaleDateString("ko-KR")}</p>
          <p className="hero-copy">{post.readTime}</p>
        </aside>

        <article className="detail-panel">
          <h1 className="detail-title">{post.title}</h1>
          <p className="detail-copy">{post.summary}</p>
          <div className="detail-body">{post.body}</div>

          {post.media.length ? (
            <section className="detail-media-grid">
              {post.media.map((item) => (
                <figure key={item.url}>
                  <div className="detail-media">
                    {item.type === "image" ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={item.url} alt={item.caption || post.title} />
                    ) : (
                      <video src={item.url} controls playsInline />
                    )}
                  </div>
                  {item.caption ? <figcaption className="detail-caption">{item.caption}</figcaption> : null}
                </figure>
              ))}
            </section>
          ) : null}
        </article>
      </main>
    </>
  );
}
