import { promises as fs } from "fs";
import path from "path";
import { BlogPost, NewPostPayload } from "@/types/post";

const dataDir = path.join(process.cwd(), "data");
const postsPath = path.join(dataDir, "posts.json");

async function ensureStore() {
  await fs.mkdir(dataDir, { recursive: true });

  try {
    await fs.access(postsPath);
  } catch {
    await fs.writeFile(postsPath, "[]", "utf8");
  }
}

export async function getPosts(): Promise<BlogPost[]> {
  await ensureStore();
  const raw = await fs.readFile(postsPath, "utf8");
  const posts = JSON.parse(raw) as BlogPost[];

  return posts.sort((a, b) => {
    return new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime();
  });
}

export async function getPostBySlug(slug: string) {
  const posts = await getPosts();
  return posts.find((post) => post.slug === slug) ?? null;
}

function slugify(input: string) {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9가-힣\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

function calculateReadTime(body: string) {
  const words = body.trim().split(/\s+/).filter(Boolean).length;
  const minutes = Math.max(1, Math.ceil(words / 220));
  return `${minutes} min read`;
}

export async function createPost(payload: NewPostPayload): Promise<BlogPost> {
  const posts = await getPosts();
  const baseSlug = slugify(payload.title) || `post-${Date.now()}`;
  const slug =
    posts.some((post) => post.slug === baseSlug)
      ? `${baseSlug}-${Date.now().toString().slice(-5)}`
      : baseSlug;

  const nextPost: BlogPost = {
    id: crypto.randomUUID(),
    slug,
    title: payload.title.trim(),
    summary: payload.summary.trim(),
    body: payload.body.trim(),
    category: payload.category.trim() || "Journal",
    publishedAt: new Date().toISOString(),
    readTime: calculateReadTime(payload.body),
    featured: payload.featured,
    media: payload.media
  };

  const normalizedPosts = payload.featured
    ? posts.map((post) => ({
        ...post,
        featured: false
      }))
    : posts;

  const updated = [nextPost, ...normalizedPosts];
  await fs.writeFile(postsPath, JSON.stringify(updated, null, 2), "utf8");
  return nextPost;
}

export async function upsertPost(payload: NewPostPayload): Promise<BlogPost> {
  if (!payload.id) {
    return createPost(payload);
  }

  const posts = await getPosts();
  const existing = posts.find((post) => post.id === payload.id);

  if (!existing) {
    return createPost(payload);
  }

  const normalizedPosts = payload.featured
    ? posts.map((post) => ({
        ...post,
        featured: post.id === payload.id
      }))
    : posts.map((post) => ({
        ...post,
        featured: post.id === payload.id ? payload.featured : post.featured
      }));

  const updatedPosts = normalizedPosts.map((post) => {
    if (post.id !== payload.id) {
      return post;
    }

    return {
      ...post,
      title: payload.title.trim(),
      summary: payload.summary.trim(),
      body: payload.body.trim(),
      category: payload.category.trim() || "Journal",
      featured: payload.featured,
      readTime: calculateReadTime(payload.body),
      media: payload.media
    };
  });

  const updated = updatedPosts.sort((a, b) => {
    return new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime();
  });

  await fs.writeFile(postsPath, JSON.stringify(updated, null, 2), "utf8");
  return updated.find((post) => post.id === payload.id)!;
}

export async function deletePost(id: string) {
  const posts = await getPosts();
  const nextPosts = posts.filter((post) => post.id !== id);
  const deleted = posts.find((post) => post.id === id) ?? null;

  await fs.writeFile(postsPath, JSON.stringify(nextPosts, null, 2), "utf8");
  return deleted;
}
