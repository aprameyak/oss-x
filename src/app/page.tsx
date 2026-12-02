export default function HomePage() {
  return (
    <main className="mx-auto flex min-h-screen max-w-3xl flex-col justify-center gap-4 px-6 py-16">
      <p className="text-sm tracking-wide text-[var(--muted)]">oss-x</p>
      <h1 className="text-4xl font-semibold tracking-tight">
        See which repos need you this week.
      </h1>
      <p className="max-w-xl text-lg text-[var(--muted)]">
        Ranked triage for maintainers. Debt, load, and freshness — not another
        vanity scoreboard.
      </p>
      <div className="mt-4 flex flex-wrap gap-3">
        <a
          href="/app"
          className="rounded-md bg-[var(--accent)] px-4 py-2 text-sm font-medium text-white"
        >
          Open triage
        </a>
        <a
          href="https://github.com/aprameyak/oss-x"
          className="rounded-md border border-[var(--line)] px-4 py-2 text-sm font-medium"
        >
          GitHub
        </a>
      </div>
    </main>
  );
}
