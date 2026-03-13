import Link from "next/link";
import { BlogPost } from "@/types/post";

function PrimaryMedia({ post }: { post: BlogPost }) {
  const media = post.media[0];

  if (!media) {
    return null;
  }

  return (
    <div className="post-media">
      {media.type === "image" ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={media.url} alt={post.title} />
      ) : (
        <video src={media.url} muted playsInline autoPlay loop />
      )}
    </div>
  );
}

export function HomePage({ posts }: { posts: BlogPost[] }) {
  const featured = posts.find((post) => post.featured) ?? posts[0];
  const rest = featured ? posts.filter((post) => post.id !== featured.id) : posts;

  return (
    <>
      <section className="hero shell">
        <div className="hero-grid">
          <div className="hero-panel">
            <div className="eyebrow">Movie Review & Daily Notes</div>
            <div>
              <h1 className="hero-title">Screens. Days. Fragments.</h1>
              <p className="hero-copy">
                영화 리뷰와 하루의 장면을 강한 타이포와 리듬으로 정리하는 개인 아카이브.
                조용하지만 선명하게, 한 편의 장면처럼 읽히는 블로그입니다.
              </p>
            </div>
            {featured ? (
              <Link className="cta" href={`/posts/${featured.slug}`}>
                Featured Story
                <span>{featured.title}</span>
              </Link>
            ) : null}
          </div>
          <div className="floating-stack">
            <article className="floating-card">
              <div className="label">This Week</div>
              <div className="metric">{posts.length}</div>
              <p className="metric-copy">지금까지 쌓인 리뷰와 일상 기록.</p>
            </article>
            {featured ? (
              <article className="floating-card">
                <div className="label">{featured.category}</div>
                <h2 className="post-title">{featured.title}</h2>
                <p className="post-excerpt">{featured.summary}</p>
                <div className="meta-row">
                  <span>{new Date(featured.publishedAt).toLocaleDateString("ko-KR")}</span>
                  <span>{featured.readTime}</span>
                </div>
              </article>
            ) : null}
          </div>
        </div>
        <div className="marquee">
          <div className="marquee-track">
            <span>Melbon Archive</span>
            <span>Movie Reviews</span>
            <span>Daily Notes</span>
            <span>Photo & Video Journal</span>
            <span>Melbon Archive</span>
            <span>Movie Reviews</span>
            <span>Daily Notes</span>
            <span>Photo & Video Journal</span>
          </div>
        </div>
      </section>

      <section className="section shell" id="about">
        <div className="section-head">
          <div>
            <div className="eyebrow">Archive</div>
            <h2 className="section-title">Latest Entries</h2>
          </div>
          <p className="hero-copy">
            흰 여백과 검은 활자, 그리고 이미지와 영상이 함께 흘러가는 구조로 설계했습니다.
          </p>
        </div>

        <div className="post-grid">
          {(featured ? [featured, ...rest] : posts).map((post) => (
            <Link className="post-card" href={`/posts/${post.slug}`} key={post.id}>
              <PrimaryMedia post={post} />
              <div className="label">{post.category}</div>
              <h3 className="post-title">{post.title}</h3>
              <p className="post-excerpt">{post.summary}</p>
              <div className="meta-row">
                <span>{new Date(post.publishedAt).toLocaleDateString("ko-KR")}</span>
                <span>{post.readTime}</span>
              </div>
              <div className="cta">Read Article</div>
            </Link>
          ))}
        </div>
      </section>
    </>
  );
}
