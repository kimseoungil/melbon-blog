import { NextResponse } from "next/server";
import { createAdminSession, validateAdminPassword } from "@/lib/auth";

export async function POST(request: Request) {
  const { password } = (await request.json()) as { password?: string };

  if (!password || !validateAdminPassword(password)) {
    return NextResponse.json({ message: "Incorrect password." }, { status: 401 });
  }

  await createAdminSession();
  return NextResponse.json({ ok: true });
}
