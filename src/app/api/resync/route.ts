import { auth } from "@/auth";
import { resolveAccessToken } from "@/lib/access-token";
import { getFleet, invalidateFleet } from "@/lib/fleet-cache";
import { authConfigured } from "@/lib/github";

export const dynamic = "force-dynamic";

export async function POST() {
  const session = authConfigured() ? await auth() : null;
  const token = await resolveAccessToken(session?.accessToken);
  if (!token) {
    return Response.json({ error: "auth required" }, { status: 401 });
  }

  try {
    invalidateFleet(token);
    const repos = await getFleet(token, Date.now(), { force: true });
    return Response.json({ ok: true, count: repos.length });
  } catch {
    return Response.json({ error: "resync failed" }, { status: 502 });
  }
}
