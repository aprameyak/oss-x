import { NextResponse } from "next/server";
import { INSTALLATION_COOKIE } from "@/lib/github-app";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  const res = NextResponse.redirect(new URL("/setup", req.url));
  res.cookies.set(INSTALLATION_COOKIE, "", {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 0,
  });
  return res;
}
