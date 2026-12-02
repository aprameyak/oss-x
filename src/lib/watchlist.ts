export const WATCHLIST_STORAGE_KEY = "oss-x-watch";

export function parseWatchlist(raw: string | null): string[] {
  if (!raw) return [];
  try {
    const data = JSON.parse(raw) as unknown;
    if (!Array.isArray(data)) return [];
    return data.filter((id): id is string => typeof id === "string" && id.length > 0);
  } catch {
    return [];
  }
}

export function toggleWatch(ids: string[], repoId: string): string[] {
  const set = new Set(ids);
  if (set.has(repoId)) set.delete(repoId);
  else set.add(repoId);
  return [...set];
}

export function filterWatched<T extends { id: string }>(
  repos: T[],
  watchIds: string[],
  watchingOnly: boolean,
): T[] {
  if (!watchingOnly || watchIds.length === 0) return repos;
  const set = new Set(watchIds);
  return repos.filter((r) => set.has(r.id));
}
