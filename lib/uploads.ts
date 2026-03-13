import { promises as fs } from "fs";
import path from "path";

const uploadDir = path.join(process.cwd(), "public", "uploads");

export async function saveUpload(file: File) {
  await fs.mkdir(uploadDir, { recursive: true });
  const extension = path.extname(file.name) || "";
  const safeBase = path
    .basename(file.name, extension)
    .replace(/[^a-zA-Z0-9-_]/g, "-")
    .toLowerCase();
  const filename = `${Date.now()}-${safeBase}${extension.toLowerCase()}`;
  const filePath = path.join(uploadDir, filename);
  const buffer = Buffer.from(await file.arrayBuffer());

  await fs.writeFile(filePath, buffer);

  return {
    url: `/uploads/${filename}`,
    type: file.type.startsWith("video/") ? "video" : "image"
  } as const;
}
