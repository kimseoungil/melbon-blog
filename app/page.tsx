import { HomePage } from "@/components/home-page";
import { SiteHeader } from "@/components/site-header";
import { getPosts } from "@/lib/posts";

export const dynamic = "force-dynamic";

export default async function Page() {
  const posts = await getPosts();

  return (
    <>
      <SiteHeader />
      <HomePage posts={posts} />
    </>
  );
}
