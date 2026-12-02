export default function TriagePage() {
  return (
    <main className="mx-auto max-w-5xl px-6 py-10">
      <header className="mb-8 flex items-end justify-between gap-4 border-b border-[var(--line)] pb-4">
        <div>
          <p className="text-sm text-[var(--muted)]">oss-x</p>
          <h1 className="text-2xl font-semibold tracking-tight">Triage</h1>
        </div>
        <p className="text-sm text-[var(--muted)]">offline</p>
      </header>
      <div className="border border-dashed border-[var(--line)] px-4 py-10 text-center text-sm text-[var(--muted)]">
        Connect GitHub.
      </div>
    </main>
  );
}
