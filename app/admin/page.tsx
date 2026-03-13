import { AdminShell } from "@/components/admin-shell";
import { SiteHeader } from "@/components/site-header";
import { isAdminAuthenticated } from "@/lib/auth";
import { getPosts } from "@/lib/posts";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const authenticated = await isAdminAuthenticated();
  const posts = authenticated ? await getPosts() : [];

  return (
    <>
      <SiteHeader />
      <AdminShell authenticated={authenticated} posts={posts} />
    </>
  );
}
