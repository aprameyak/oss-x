import { auth } from "@/auth";
import { AuthButtons } from "@/components/auth-buttons";
import { SendDigestButton } from "@/components/send-digest";
import { SiteHeader } from "@/components/site-header";
import { TriageQueue } from "@/components/triage-queue";
import { getFleet } from "@/lib/fleet-cache";
import { geminiConfigured } from "@/lib/gemini";
import { authConfigured } from "@/lib/github";
import {
  fetchInstallationToken,
  githubAppConfigured,
} from "@/lib/github-app";
import { resendConfigured } from "@/lib/resend";
import { sampleFleet } from "@/lib/sample-fleet";

export const dynamic = "force-dynamic";

export default async function TriagePage() {
  const session = authConfigured() ? await auth() : null;
  let token = session?.accessToken;
  if (!token && githubAppConfigured()) {
    try {
      token = await fetchInstallationToken();
    } catch {
      token = undefined;
    }
  }

  let mode: "sample" | "live" = "sample";
  let repos = sampleFleet();
  let error: string | null = null;

  if (token) {
    try {
      repos = await getFleet(token);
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
            <SendDigestButton
              enabled={Boolean(session?.accessToken) && resendConfigured()}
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
