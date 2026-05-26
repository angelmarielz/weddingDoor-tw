import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import bcrypt from "bcryptjs";
import { randomBytes } from "node:crypto";
import { prisma } from "@/lib/db";

const COOKIE_NAME = "wd_session";
const SESSION_DAYS = 30;

/* ── Password helpers ──────────────────────────────────────── */

export async function hashPassword(plain: string): Promise<string> {
  return bcrypt.hash(plain, 10);
}

export async function verifyPassword(
  plain: string,
  hash: string,
): Promise<boolean> {
  return bcrypt.compare(plain, hash);
}

/* ── Email validation ─────────────────────────────────────── */

export function validateEmail(email: string): { ok: boolean; reason?: string } {
  const trimmed = email.trim().toLowerCase();
  if (!trimmed) return { ok: false, reason: "請輸入 Email" };
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed))
    return { ok: false, reason: "Email 格式不正確" };
  if (trimmed.length > 200) return { ok: false, reason: "Email 太長了" };
  return { ok: true };
}

export function validatePassword(p: string): {
  ok: boolean;
  reason?: string;
} {
  if (!p) return { ok: false, reason: "請輸入密碼" };
  if (p.length < 8) return { ok: false, reason: "密碼至少 8 個字元" };
  if (p.length > 200) return { ok: false, reason: "密碼太長了" };
  return { ok: true };
}

/* ── Sessions ──────────────────────────────────────────────── */

function newToken(): string {
  return randomBytes(32).toString("base64url");
}

export async function createSession(userId: string): Promise<string> {
  const token = newToken();
  const expiresAt = new Date(Date.now() + SESSION_DAYS * 24 * 60 * 60 * 1000);

  await prisma.userSession.create({
    data: { id: token, userId, expiresAt },
  });

  const jar = await cookies();
  jar.set(COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    expires: expiresAt,
  });

  return token;
}

export async function destroyCurrentSession(): Promise<void> {
  const jar = await cookies();
  const token = jar.get(COOKIE_NAME)?.value;
  if (token) {
    await prisma.userSession.deleteMany({ where: { id: token } }).catch(() => null);
  }
  jar.delete(COOKIE_NAME);
}

export async function getCurrentUser() {
  const jar = await cookies();
  const token = jar.get(COOKIE_NAME)?.value;
  if (!token) return null;

  const session = await prisma.userSession
    .findUnique({
      where: { id: token },
      include: { user: true },
    })
    .catch(() => null);

  if (!session) return null;
  if (session.expiresAt < new Date()) {
    await prisma.userSession.delete({ where: { id: token } }).catch(() => null);
    return null;
  }
  return session.user;
}

/** Convenience wrapper — redirects to /login if no user. */
export async function requireUser() {
  const u = await getCurrentUser();
  if (!u) redirect("/login");
  return u;
}

/* ── Account ops ──────────────────────────────────────────── */

export async function registerUser(
  email: string,
  password: string,
  name?: string,
): Promise<{ ok: true; userId: string } | { ok: false; reason: string }> {
  const e = validateEmail(email);
  if (!e.ok) return { ok: false, reason: e.reason ?? "Email 不正確" };
  const p = validatePassword(password);
  if (!p.ok) return { ok: false, reason: p.reason ?? "密碼不合規定" };

  const normalized = email.trim().toLowerCase();
  const existing = await prisma.user.findUnique({ where: { email: normalized } });
  if (existing) return { ok: false, reason: "這個 Email 已經註冊過了" };

  const passwordHash = await hashPassword(password);
  const user = await prisma.user.create({
    data: {
      email: normalized,
      passwordHash,
      name: name?.trim() || null,
    },
  });
  return { ok: true, userId: user.id };
}

export async function loginUser(
  email: string,
  password: string,
): Promise<{ ok: true; userId: string } | { ok: false; reason: string }> {
  const normalized = email.trim().toLowerCase();
  if (!normalized || !password)
    return { ok: false, reason: "請輸入 Email 與密碼" };

  const user = await prisma.user.findUnique({ where: { email: normalized } });
  if (!user) return { ok: false, reason: "帳號或密碼錯誤" };
  const ok = await verifyPassword(password, user.passwordHash);
  if (!ok) return { ok: false, reason: "帳號或密碼錯誤" };
  return { ok: true, userId: user.id };
}
