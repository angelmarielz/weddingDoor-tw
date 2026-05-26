import { NextResponse } from "next/server";
import { destroyCurrentSession } from "@/lib/auth";

async function handle(req: Request) {
  await destroyCurrentSession();
  return NextResponse.redirect(new URL("/", req.url));
}

export const POST = handle;
export const GET = handle;
