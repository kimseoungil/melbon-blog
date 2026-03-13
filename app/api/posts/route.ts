import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { deletePost, upsertPost } from "@/lib/posts";
import { NewPostPayload } from "@/types/post";
import { isAdminAuthenticated } from "@/lib/auth";

function isValidPayload(payload: Partial<NewPostPayload>): payload is NewPostPayload {
  return Boolean(payload.title?.trim() && payload.summary?.trim() && payload.body?.trim());
}

export async function POST(request: Request) {
  try {
    if (!(await isAdminAuthenticated())) {
      return NextResponse.json({ message: "Admin login is required." }, { status: 401 });
    }

    const payload = (await request.json()) as Partial<NewPostPayload>;

    if (!isValidPayload(payload)) {
      return NextResponse.json(
        { message: "Title, summary, and body are required." },
        { status: 400 }
      );
    }

    const created = await upsertPost({
      id: payload.id,
      title: payload.title,
      summary: payload.summary,
      body: payload.body,
      category: payload.category ?? "Journal",
      featured: Boolean(payload.featured),
      media: Array.isArray(payload.media) ? payload.media : []
    });

    revalidatePath("/");
    revalidatePath(`/posts/${created.slug}`);

    return NextResponse.json(created, { status: 201 });
  } catch {
    return NextResponse.json({ message: "Failed to save the post." }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  try {
    if (!(await isAdminAuthenticated())) {
      return NextResponse.json({ message: "Admin login is required." }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");

    if (!id) {
      return NextResponse.json({ message: "A post id is required." }, { status: 400 });
    }

    const deleted = await deletePost(id);

    if (!deleted) {
      return NextResponse.json({ message: "Post not found." }, { status: 404 });
    }

    revalidatePath("/");
    revalidatePath(`/posts/${deleted.slug}`);

    return NextResponse.json({ id: deleted.id, slug: deleted.slug });
  } catch {
    return NextResponse.json({ message: "Failed to delete the post." }, { status: 500 });
  }
}
