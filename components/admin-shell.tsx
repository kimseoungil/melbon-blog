import { BlogPost } from "@/types/post";
import { AdminStudio } from "@/components/admin-studio";
import { AdminLogin } from "@/components/admin-login";

type Props = {
  authenticated: boolean;
  posts: BlogPost[];
};

export function AdminShell({ authenticated, posts }: Props) {
  if (!authenticated) {
    return <AdminLogin />;
  }

  return <AdminStudio posts={posts} />;
}
