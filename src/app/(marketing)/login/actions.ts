"use server";

import { redirect } from "next/navigation";
import { createSession, loginUser } from "@/lib/auth";

export async function loginAction(fd: FormData) {
  const email = String(fd.get("email") ?? "");
  const password = String(fd.get("password") ?? "");
  const next = String(fd.get("next") ?? "");

  const result = await loginUser(email, password);
  if (!result.ok) {
    redirect(
      `/login?err=${encodeURIComponent(result.reason)}${
        next ? `&next=${encodeURIComponent(next)}` : ""
      }`,
    );
  }

  await createSession(result.userId);
  redirect(next && next.startsWith("/") ? next : "/projects");
}
