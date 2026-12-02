import type { LockedPackage } from "./lockfiles";

export function majorOf(version: string): number | null {
  const cleaned = version.trim().replace(/^[vV=^~]+/, "");
  const m = cleaned.match(/^(\d+)/);
  if (!m) return null;
  const n = Number(m[1]);
  return Number.isFinite(n) ? n : null;
}

export function isMajorBehind(current: string, latest: string): boolean {
  const a = majorOf(current);
  const b = majorOf(latest);
  if (a == null || b == null) return false;
  return b > a;
}

export function uniqueNpmPackages(
  packages: LockedPackage[],
  limit = 40,
): LockedPackage[] {
  const out: LockedPackage[] = [];
  const seen = new Set<string>();
  for (const pkg of packages) {
    if (pkg.ecosystem !== "npm") continue;
    if (seen.has(pkg.name)) continue;
    seen.add(pkg.name);
    out.push(pkg);
    if (out.length >= limit) break;
  }
  return out;
}

export async function fetchNpmLatest(name: string): Promise<string | null> {
  const encoded = encodeURIComponent(name).replace(/^%40/, "@");
  const res = await fetch(`https://registry.npmjs.org/${encoded}/latest`, {
    headers: { Accept: "application/json", "User-Agent": "oss-x" },
    cache: "no-store",
  });
  if (!res.ok) return null;
  const data = (await res.json()) as { version?: string };
  return data.version ?? null;
}

export async function countNpmOutdatedMajors(
  packages: LockedPackage[],
): Promise<number> {
  const targets = uniqueNpmPackages(packages);
  let count = 0;
  for (const pkg of targets) {
    try {
      const latest = await fetchNpmLatest(pkg.name);
      if (latest && isMajorBehind(pkg.version, latest)) count += 1;
    } catch {
      continue;
    }
  }
  return count;
}
