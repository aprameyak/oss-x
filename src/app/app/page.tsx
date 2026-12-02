import { SiteHeader } from "@/components/site-header";
import { TriageQueue } from "@/components/triage-queue";
import { sampleFleet } from "@/lib/sample-fleet";

export default function TriagePage() {
  const repos = sampleFleet();

  return (
    <>
      <SiteHeader here="triage" />
      <main className="mx-auto max-w-5xl px-6 py-8">
        <header className="mb-6 flex flex-wrap items-end justify-between gap-4 border-b border-[var(--line)] pb-4">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight">Triage</h1>
            <p className="text-sm text-[var(--muted)]">
              Criticals first, then urgency.
            </p>
          </div>
          <p className="text-sm text-[var(--muted)]">GitHub not connected</p>
        </header>
        <TriageQueue repos={repos} mode="sample" />
      </main>
    </>
  );
}
