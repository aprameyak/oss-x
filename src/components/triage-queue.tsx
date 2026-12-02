"use client";

import Link from "next/link";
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
import {
  WATCHLIST_STORAGE_KEY,
  filterWatched,
  parseWatchlist,
  toggleWatch,
} from "@/lib/watchlist";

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

function readWatch(): string[] {
  return parseWatchlist(window.localStorage.getItem(WATCHLIST_STORAGE_KEY));
}

function writeWatch(ids: string[]) {
  window.localStorage.setItem(WATCHLIST_STORAGE_KEY, JSON.stringify(ids));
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
  const [watchIds, setWatchIds] = useState<string[]>([]);
  const [watchingOnly, setWatchingOnly] = useState(false);

  useEffect(() => {
    setSnoozes(readSnoozes());
    setWatchIds(readWatch());
  }, []);

  const visible = useMemo(() => {
    const base = filterWatched(repos, watchIds, watchingOnly);
    if (showSnoozed) return base;
    return base.filter((repo) => !isSnoozed(snoozes, repo.id));
  }, [repos, snoozes, showSnoozed, watchIds, watchingOnly]);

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

  function onWatch(repoId: string) {
    const next = toggleWatch(watchIds, repoId);
    setWatchIds(next);
    writeWatch(next);
  }

  return (
    <div className="flex flex-col gap-3">
      {mode === "sample" ? (
        <p className="text-sm text-[var(--warn)]">Sample data</p>
      ) : null}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-[var(--muted)]">
          {visible.length} shown
          {watchIds.length > 0 ? ` · ${watchIds.length} watched` : ""}
        </p>
        <div className="flex flex-wrap gap-3 text-sm text-[var(--muted)]">
          <button
            type="button"
            className="underline-offset-2 hover:underline"
            onClick={() => setWatchingOnly((v) => !v)}
          >
            {watchingOnly ? "Show all" : "Watched only"}
          </button>
          <button
            type="button"
            className="underline-offset-2 hover:underline"
            onClick={() => setShowSnoozed((v) => !v)}
          >
            {showSnoozed ? "Hide snoozed" : "Show snoozed"}
          </button>
        </div>
      </div>
      <ul className="divide-y divide-[var(--line)] border border-[var(--line)]">
        {visible.map((repo) => {
          const scores = repo.scores;
          const snoozed = isSnoozed(snoozes, repo.id);
          const watched = watchIds.includes(repo.id);
          return (
            <li
              key={repo.id}
              className="flex flex-col gap-2 px-4 py-3 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <Link
                    href={`/app/repos/${repo.owner}/${repo.name}`}
                    className="font-medium hover:underline"
                  >
                    {repo.owner}/{repo.name}
                  </Link>
                  {scores?.critical ? (
                    <span className="text-xs font-medium uppercase tracking-wide text-[var(--danger)]">
                      critical
                    </span>
                  ) : null}
                  {scores?.loadFlag === "high" ? (
                    <span className="text-xs font-medium uppercase tracking-wide text-[var(--warn)]">
                      load
                    </span>
                  ) : null}
                  {watched ? (
                    <span className="text-xs font-medium uppercase tracking-wide text-[var(--accent)]">
                      watch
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
              <div className="flex shrink-0 flex-wrap items-center gap-2 text-sm">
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
                <button
                  type="button"
                  className="rounded-md border border-[var(--line)] px-3 py-1.5"
                  onClick={() => onWatch(repo.id)}
                >
                  {watched ? "Unwatch" : "Watch"}
                </button>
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
