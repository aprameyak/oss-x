import { cookies } from "next/headers";
import { auth } from "@/auth";
import { AuthButtons } from "@/components/auth-buttons";
import { QueueActions } from "@/components/queue-actions";
import { SiteHeader } from "@/components/site-header";
import { TriageQueue } from "@/components/triage-queue";
import { resolveAccessToken } from "@/lib/access-token";
import { getFleet } from "@/lib/fleet-cache";
import { geminiConfigured } from "@/lib/gemini";
import { authConfigured } from "@/lib/github";
import { resendConfigured } from "@/lib/resend";
import { sampleFleet } from "@/lib/sample-fleet";
import { WATCHLIST_COOKIE, parseWatchCookie } from "@/lib/watchlist";

export const dynamic = "force-dynamic";

export default async function TriagePage() {
  const session = authConfigured() ? await auth() : null;
  const token = await resolveAccessToken(session?.accessToken);
  const jar = await cookies();
  const preferIds = parseWatchCookie(jar.get(WATCHLIST_COOKIE)?.value);

  let mode: "sample" | "live" = "sample";
  let repos = sampleFleet();
  let error: string | null = null;

  if (token) {
    try {
      repos = await getFleet(token, Date.now(), { preferIds });
      mode = "live";
    } catch {
      error = "Could not load repos from GitHub.";
      repos = sampleFleet();
      mode = "sample";
    }
  }

  return (
    <>
      <SiteHeader here="triage" />
      <main className="mx-auto max-w-5xl px-6 py-8">
        <header className="mb-6 flex flex-wrap items-end justify-between gap-4 border-b border-[var(--line)] pb-4">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight">Triage</h1>
          </div>
          <AuthButtons signedIn={Boolean(session)} />
        </header>
        {error ? (
          <p className="mb-4 text-sm text-[var(--danger)]">{error}</p>
        ) : null}
        {mode === "live" ? (
          <div className="mb-4">
            <QueueActions
              repos={repos}
              resyncEnabled={Boolean(token)}
              emailEnabled={Boolean(session?.accessToken) && resendConfigured()}
            />
          </div>
        ) : null}
        {mode === "live" && repos.length === 0 ? (
          <p className="text-sm text-[var(--muted)]">
            No public non-fork personal or org repos on this account.
          </p>
        ) : (
          <TriageQueue
            repos={repos}
            mode={mode}
            craftEnabled={Boolean(session?.accessToken) && geminiConfigured()}
          />
        )}
      </main>
    </>
  );
}
