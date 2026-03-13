import crypto from "crypto";
import { cookies } from "next/headers";

const cookieName = "melbon_admin_session";

function getSecret() {
  return process.env.ADMIN_PASSWORD || "change-this-password";
}

function signature(value: string) {
  return crypto.createHmac("sha256", getSecret()).update(value).digest("hex");
}

export async function isAdminAuthenticated() {
  const cookieStore = await cookies();
  const session = cookieStore.get(cookieName)?.value;

  if (!session) {
    return false;
  }

  const [value, signed] = session.split(".");

  if (!value || !signed) {
    return false;
  }

  return signature(value) === signed && value === "admin";
}

export async function createAdminSession() {
  const cookieStore = await cookies();
  const value = "admin";
  const signed = signature(value);

  cookieStore.set(cookieName, `${value}.${signed}`, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 7
  });
}

export async function clearAdminSession() {
  const cookieStore = await cookies();
  cookieStore.delete(cookieName);
}

export function validateAdminPassword(password: string) {
  return password === getSecret();
}
