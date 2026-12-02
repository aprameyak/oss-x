import type { TrackedRepo } from "@/lib/types";

export function TriageQueue({
  repos,
  mode,
}: {
  repos: TrackedRepo[];
  mode: "sample" | "live";
}) {
  return (
    <div className="flex flex-col gap-3">
      {mode === "sample" ? (
        <p className="text-sm text-[var(--warn)]">
          Sample fleet — not your GitHub data.
        </p>
      ) : null}
      <ul className="divide-y divide-[var(--line)] border border-[var(--line)]">
        {repos.map((repo) => {
          const scores = repo.scores;
          return (
            <li
              key={repo.id}
              className="flex flex-col gap-2 px-4 py-3 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <a
                    href={repo.htmlUrl}
                    className="font-medium hover:underline"
                    target="_blank"
                    rel="noreferrer"
                  >
                    {repo.owner}/{repo.name}
                  </a>
                  {scores?.critical ? (
                    <span className="text-xs font-medium uppercase tracking-wide text-[var(--danger)]">
                      critical
                    </span>
                  ) : null}
                  {scores?.loadFlag === "high" ? (
                    <span className="text-xs font-medium uppercase tracking-wide text-[var(--warn)]">
                      high load
                    </span>
                  ) : null}
                </div>
                <p className="text-sm text-[var(--muted)]">
                  {scores?.why ?? "—"}
                </p>
              </div>
              <div className="flex shrink-0 items-center gap-4 text-sm">
                <span className="mono text-[var(--muted)]">
                  {scores ? scores.urgency : "—"}
                </span>
                <a
                  href={repo.htmlUrl}
                  className="rounded-md border border-[var(--line)] px-3 py-1.5"
                  target="_blank"
                  rel="noreferrer"
                >
                  Open
                </a>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
