"use client";

import { useState, useTransition } from "react";
import { BlogPost, MediaItem, NewPostPayload } from "@/types/post";

const initialForm: NewPostPayload = {
  id: undefined,
  title: "",
  summary: "",
  body: "",
  category: "Movie Review",
  featured: false,
  media: []
};

export function AdminStudio({ posts }: { posts: BlogPost[] }) {
  const [form, setForm] = useState<NewPostPayload>(initialForm);
  const [status, setStatus] = useState("Upload images or video and publish your next post.");
  const [postList, setPostList] = useState(posts);
  const [isSaving, startSaving] = useTransition();
  const [isUploading, startUploading] = useTransition();
  const [isDeleting, startDeleting] = useTransition();

  async function uploadFile(file: File) {
    const body = new FormData();
    body.append("file", file);

    const response = await fetch("/api/upload", {
      method: "POST",
      body
    });

    if (!response.ok) {
      throw new Error("Upload failed.");
    }

    return (await response.json()) as MediaItem;
  }

  function handleUpload(files: FileList | null) {
    if (!files?.length) {
      return;
    }

    startUploading(async () => {
      try {
        setStatus("Uploading media...");
        const uploaded = await Promise.all(Array.from(files).map(uploadFile));
        setForm((current) => ({
          ...current,
          media: [...current.media, ...uploaded]
        }));
        setStatus("Upload completed.");
      } catch (error) {
        setStatus(error instanceof Error ? error.message : "An upload error occurred.");
      }
    });
  }

  function removeMedia(targetUrl: string) {
    setForm((current) => ({
      ...current,
      media: current.media.filter((item) => item.url !== targetUrl)
    }));
  }

  function editPost(post: BlogPost) {
    setForm({
      id: post.id,
      title: post.title,
      summary: post.summary,
      body: post.body,
      category: post.category,
      featured: post.featured,
      media: post.media
    });
    setStatus(`Editing "${post.title}".`);
  }

  function resetForm() {
    setForm(initialForm);
    setStatus("Ready for a new draft.");
  }

  function logout() {
    startSaving(async () => {
      await fetch("/api/admin/logout", {
        method: "POST"
      });
      window.location.reload();
    });
  }

  function handleDelete(id: string) {
    startDeleting(async () => {
      const response = await fetch(`/api/posts?id=${id}`, {
        method: "DELETE"
      });

      if (!response.ok) {
        const payload = (await response.json()) as { message?: string };
        setStatus(payload.message ?? "Delete failed.");
        return;
      }

      const deleted = (await response.json()) as { id: string };
      setPostList((current) => current.filter((post) => post.id !== deleted.id));

      if (form.id === deleted.id) {
        setForm(initialForm);
      }

      setStatus("The post was deleted.");
    });
  }

  function submitPost() {
    startSaving(async () => {
      try {
        setStatus(form.id ? "Updating the post..." : "Saving the post...");
        const response = await fetch("/api/posts", {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify(form)
        });

        if (!response.ok) {
          const payload = (await response.json()) as { message?: string };
          throw new Error(payload.message ?? "Save failed.");
        }

        const created = (await response.json()) as BlogPost;
        setPostList((current) => {
          const next = [created, ...current.filter((post) => post.id !== created.id)];
          return next.sort((a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime());
        });
        setForm(initialForm);
        setStatus(`Saved successfully. Post URL: /posts/${created.slug}`);
      } catch (error) {
        setStatus(error instanceof Error ? error.message : "An error occurred while saving.");
      }
    });
  }

  return (
    <div className="admin-wrap shell">
      <aside className="admin-card admin-stack">
        <div className="eyebrow">Admin</div>
        <h1 className="admin-title">Writing Studio</h1>
        <p className="hero-copy">
          A focused editor for movie reviews and daily notes. Uploaded images and videos appear
          as a gallery under each post.
        </p>
        <div className="status">{status}</div>
        <div className="pill-row">
          <div className="pill">Monochrome layout</div>
          <div className="pill">Local uploads</div>
          <div className="pill">Instant publish</div>
        </div>
        <button className="button button--ghost" type="button" onClick={logout}>
          Logout
        </button>
      </aside>

      <section className="admin-card">
        <div className="admin-form">
          <label className="field-label">
            Title
            <input
              value={form.title}
              onChange={(event) => setForm({ ...form, title: event.target.value })}
              placeholder="Example: The night after watching Mickey 17"
            />
          </label>

          <label className="field-label">
            Summary
            <textarea
              value={form.summary}
              onChange={(event) => setForm({ ...form, summary: event.target.value })}
              placeholder="A short summary for cards and the detail hero"
            />
          </label>

          <label className="field-label">
            Body
            <textarea
              value={form.body}
              onChange={(event) => setForm({ ...form, body: event.target.value })}
              placeholder="Write your review or daily note here."
            />
          </label>

          <div className="upload-row">
            <label className="button button--ghost">
              Upload Media
              <input
                hidden
                type="file"
                accept="image/*,video/*"
                multiple
                onChange={(event) => handleUpload(event.target.files)}
              />
            </label>

            <label className="field-label" style={{ minWidth: 220 }}>
              Category
              <select
                value={form.category}
                onChange={(event) => setForm({ ...form, category: event.target.value })}
              >
                <option>Movie Review</option>
                <option>Daily Note</option>
                <option>Journal</option>
              </select>
            </label>

            <label className="pill">
              <input
                type="checkbox"
                checked={form.featured}
                onChange={(event) => setForm({ ...form, featured: event.target.checked })}
              />
              Show as featured
            </label>
          </div>

          <div className="media-list">
            {form.media.map((item) => (
              <div className="pill-row" key={item.url}>
                <div className="pill">{item.type === "image" ? "Image" : "Video"}</div>
                <div className="pill">{item.url}</div>
                <button className="button button--ghost" type="button" onClick={() => removeMedia(item.url)}>
                  Remove
                </button>
              </div>
            ))}
          </div>

          <button className="button" type="button" onClick={submitPost} disabled={isSaving || isUploading}>
            {isSaving ? "Saving..." : form.id ? "Update Post" : "Publish Post"}
          </button>
          <button className="button button--ghost" type="button" onClick={resetForm}>
            New Draft
          </button>
        </div>

        <div className="admin-preview">
          <div className="eyebrow">Preview Tone</div>
          <h2 className="post-title">{form.title || "Your Next Scene"}</h2>
          <p className="post-excerpt">
            {form.summary || "Your short summary appears here and shapes the first impression."}
          </p>
        </div>

        <div className="admin-preview">
          <div className="eyebrow">Published Posts</div>
          <div className="media-list">
            {postList.map((post) => (
              <div className="post-card" key={post.id}>
                <div className="label">{post.category}</div>
                <h3 className="post-title">{post.title}</h3>
                <p className="post-excerpt">{post.summary}</p>
                <div className="pill-row">
                  <button className="button button--ghost" type="button" onClick={() => editPost(post)}>
                    Edit
                  </button>
                  <button
                    className="button button--ghost"
                    type="button"
                    onClick={() => handleDelete(post.id)}
                    disabled={isDeleting}
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
