import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/auth";
import { saveUpload } from "@/lib/uploads";

export async function POST(request: Request) {
  try {
    if (!(await isAdminAuthenticated())) {
      return NextResponse.json({ message: "Admin login is required." }, { status: 401 });
    }

    const formData = await request.formData();
    const file = formData.get("file");

    if (!(file instanceof File)) {
      return NextResponse.json({ message: "No file was provided." }, { status: 400 });
    }

    if (!file.type.startsWith("image/") && !file.type.startsWith("video/")) {
      return NextResponse.json(
        { message: "Only image and video files are allowed." },
        { status: 400 }
      );
    }

    const upload = await saveUpload(file);
    return NextResponse.json(upload, { status: 201 });
  } catch {
    return NextResponse.json({ message: "Failed to upload the file." }, { status: 500 });
  }
}
