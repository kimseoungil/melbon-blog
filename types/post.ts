export type MediaItem = {
  url: string;
  type: "image" | "video";
  caption?: string;
};

export type BlogPost = {
  id: string;
  slug: string;
  title: string;
  summary: string;
  body: string;
  category: string;
  publishedAt: string;
  readTime: string;
  featured: boolean;
  media: MediaItem[];
};

export type NewPostPayload = {
  id?: string;
  title: string;
  summary: string;
  body: string;
  category: string;
  featured: boolean;
  media: MediaItem[];
};
