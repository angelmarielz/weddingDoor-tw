"use server";

import { redirect } from "next/navigation";
import { createSession, registerUser } from "@/lib/auth";

export async function registerAction(fd: FormData) {
  const email = String(fd.get("email") ?? "");
  const password = String(fd.get("password") ?? "");
  const name = String(fd.get("name") ?? "");
  const next = String(fd.get("next") ?? "");

  const result = await registerUser(email, password, name);
  if (!result.ok) {
    redirect(
      `/register?err=${encodeURIComponent(result.reason)}${
        next ? `&next=${encodeURIComponent(next)}` : ""
      }`,
    );
  }

  // Auto-login after registration
  await createSession(result.userId);
  redirect(next && next.startsWith("/") ? next : "/projects");
}
