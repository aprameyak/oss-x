"use client";

import { useEffect, useMemo, useState } from "react";
import { CraftIssueButton } from "@/components/craft-issue";
import {
  SNOOZE_STORAGE_KEY,
  clearSnooze,
  isSnoozed,
  pruneSnoozes,
  snoozeForDays,
  type SnoozeMap,
} from "@/lib/snooze";
import type { TrackedRepo } from "@/lib/types";

function readSnoozes(): SnoozeMap {
  try {
    const raw = window.localStorage.getItem(SNOOZE_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as SnoozeMap;
    return pruneSnoozes(parsed);
  } catch {
    return {};
  }
}

function writeSnoozes(map: SnoozeMap) {
  window.localStorage.setItem(SNOOZE_STORAGE_KEY, JSON.stringify(map));
}

export function TriageQueue({
  repos,
  mode,
  craftEnabled = false,
}: {
  repos: TrackedRepo[];
  mode: "sample" | "live";
  craftEnabled?: boolean;
}) {
  const [snoozes, setSnoozes] = useState<SnoozeMap>({});
  const [showSnoozed, setShowSnoozed] = useState(false);

  useEffect(() => {
    setSnoozes(readSnoozes());
  }, []);

  const visible = useMemo(() => {
    if (showSnoozed) return repos;
    return repos.filter((repo) => !isSnoozed(snoozes, repo.id));
  }, [repos, snoozes, showSnoozed]);

  function onSnooze(repoId: string) {
    const next = snoozeForDays(snoozes, repoId, 7);
    setSnoozes(next);
    writeSnoozes(next);
  }

  function onWake(repoId: string) {
    const next = clearSnooze(snoozes, repoId);
    setSnoozes(next);
    writeSnoozes(next);
  }

  return (
    <div className="flex flex-col gap-3">
      {mode === "sample" ? (
        <p className="text-sm text-[var(--warn)]">
          Sample fleet — not your GitHub data.
        </p>
      ) : null}
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm text-[var(--muted)]">
          {visible.length} shown
          {repos.length !== visible.length
            ? ` · ${repos.length - visible.length} snoozed`
            : ""}
        </p>
        <button
          type="button"
          className="text-sm text-[var(--muted)] underline-offset-2 hover:underline"
          onClick={() => setShowSnoozed((v) => !v)}
        >
          {showSnoozed ? "Hide snoozed" : "Show snoozed"}
        </button>
      </div>
      <ul className="divide-y divide-[var(--line)] border border-[var(--line)]">
        {visible.map((repo) => {
          const scores = repo.scores;
          const snoozed = isSnoozed(snoozes, repo.id);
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
                  {snoozed ? (
                    <span className="text-xs font-medium uppercase tracking-wide text-[var(--muted)]">
                      snoozed
                    </span>
                  ) : null}
                </div>
                <p className="text-sm text-[var(--muted)]">
                  {scores?.why ?? "—"}
                </p>
              </div>
              <div className="flex shrink-0 items-center gap-2 text-sm">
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
                {snoozed ? (
                  <button
                    type="button"
                    className="rounded-md border border-[var(--line)] px-3 py-1.5"
                    onClick={() => onWake(repo.id)}
                  >
                    Wake
                  </button>
                ) : (
                  <button
                    type="button"
                    className="rounded-md border border-[var(--line)] px-3 py-1.5"
                    onClick={() => onSnooze(repo.id)}
                  >
                    Snooze 7d
                  </button>
                )}
                <CraftIssueButton
                  owner={repo.owner}
                  name={repo.name}
                  why={scores?.why ?? "maintenance"}
                  urgency={scores?.urgency ?? 0}
                  critical={Boolean(scores?.critical)}
                  enabled={craftEnabled && mode === "live"}
                />
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
