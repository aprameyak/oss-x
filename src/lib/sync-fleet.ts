import { fetchRepoFile } from "./github-contents";
import { daysSince, listOwnedPublicRepos } from "./github";
import { parsePackageLock, parseRequirementsTxt } from "./lockfiles";
import { aggregateSeverities, queryOsv } from "./osv";
import { compareQueue } from "./scoring";
import { scoreRepo } from "./score-repo";
import type { Severity, TrackedRepo } from "./types";

async function vulnsForRepo(
  accessToken: string,
  owner: string,
  name: string,
): Promise<{ severity: Severity; count: number }[]> {
  const lock =
    (await fetchRepoFile(accessToken, owner, name, "package-lock.json")) ??
    (await fetchRepoFile(accessToken, owner, name, "npm-shrinkwrap.json"));
  const req = await fetchRepoFile(accessToken, owner, name, "requirements.txt");

  const packages = [
    ...(lock ? parsePackageLock(lock) : []),
    ...(req ? parseRequirementsTxt(req) : []),
  ];

  if (packages.length === 0) return [];

  try {
    const vulns = await queryOsv(packages);
    return aggregateSeverities(vulns);
  } catch {
    return [];
  }
}

async function mapPool<T, R>(
  items: T[],
  concurrency: number,
  fn: (item: T) => Promise<R>,
): Promise<R[]> {
  const out: R[] = new Array(items.length);
  let i = 0;
  async function worker() {
    while (i < items.length) {
      const idx = i;
      i += 1;
      out[idx] = await fn(items[idx]);
    }
  }
  const workers = Array.from(
    { length: Math.min(concurrency, items.length) },
    () => worker(),
  );
  await Promise.all(workers);
  return out;
}

export async function syncFleetFromGitHub(
  accessToken: string,
): Promise<TrackedRepo[]> {
  const refs = await listOwnedPublicRepos(accessToken);
  const vulnBudget = new Set(refs.slice(0, 15).map((r) => r.id));

  const tracked = await mapPool(refs, 4, async (ref) => {
    const vulns = vulnBudget.has(ref.id)
      ? await vulnsForRepo(accessToken, ref.owner, ref.name)
      : [];
    const scores = scoreRepo({
      daysSincePush: daysSince(ref.pushedAt),
      vulns,
      outdatedMajors: 0,
      medianFirstResponseDays: 0,
      openBacklog: ref.openIssues,
      activeContributors90d: 1,
    });
    return {
      ...ref,
      scores,
      packages: [],
      snoozedUntil: null,
    } satisfies TrackedRepo;
  });

  return tracked.sort((a, b) =>
    compareQueue(
      {
        critical: a.scores?.critical ?? false,
        urgency: a.scores?.urgency ?? 0,
      },
      {
        critical: b.scores?.critical ?? false,
        urgency: b.scores?.urgency ?? 0,
      },
    ),
  );
}
