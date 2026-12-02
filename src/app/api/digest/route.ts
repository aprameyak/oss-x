import { auth } from "@/auth";
import { formatDigestText, pickDigestRepos } from "@/lib/digest";
import { getFleet } from "@/lib/fleet-cache";
import { resendConfigured, sendDigestEmail } from "@/lib/resend";

export const dynamic = "force-dynamic";

export async function POST() {
  const session = await auth();
  if (!session?.accessToken) {
    return Response.json({ error: "sign in required" }, { status: 401 });
  }

  const to = session.user?.email?.trim();
  if (!to) {
    return Response.json(
      { error: "no email on session; re-auth with user:email" },
      { status: 400 },
    );
  }

  if (!resendConfigured()) {
    return Response.json({ error: "email not configured" }, { status: 503 });
  }

  try {
    const repos = await getFleet(session.accessToken);
    const text = formatDigestText(pickDigestRepos(repos, 10));
    await sendDigestEmail({
      to,
      subject: "oss-x digest",
      text,
    });
    return Response.json({ ok: true });
  } catch {
    return Response.json({ error: "send failed" }, { status: 502 });
  }
}
