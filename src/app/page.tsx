import { SiteHeader } from "@/components/site-header";

export default function HomePage() {
  return (
    <>
      <SiteHeader here="home" />
      <main className="mx-auto flex max-w-3xl flex-col gap-4 px-6 py-16">
        <h1 className="text-4xl font-semibold tracking-tight">oss-x</h1>
        <p className="max-w-xl text-[var(--muted)]">
          Rank your GitHub repos by vulns, review lag, and staleness.
        </p>
        <div className="mt-4 flex flex-wrap gap-3">
          <a
            href="/app"
            className="rounded-md bg-[var(--accent)] px-4 py-2 text-sm font-medium text-white"
          >
            Triage
          </a>
          <a
            href="/setup"
            className="rounded-md border border-[var(--line)] px-4 py-2 text-sm font-medium"
          >
            Setup
          </a>
          <a
            href="https://github.com/aprameyak/oss-x"
            className="rounded-md border border-[var(--line)] px-4 py-2 text-sm font-medium"
          >
            Source
          </a>
        </div>
      </main>
    </>
  );
}
