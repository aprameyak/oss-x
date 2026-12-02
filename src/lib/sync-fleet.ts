import { activeContributorCount90d } from "./contributors";
import { dependabotToHits, fetchDependabotAlerts } from "./dependabot";
import { fetchRepoFile } from "./github-contents";
import { daysSince, listOwnedPublicRepos } from "./github";
import {
  parseCargoLock,
  parseGemfileLock,
  parseGoSum,
  parsePackageLock,
  parseRequirementsTxt,
} from "./lockfiles";
import { osvToHits, queryOsv } from "./osv";
import { medianFirstResponseDays } from "./response-time";
import { compareQueue } from "./scoring";
import { scoreRepo } from "./score-repo";
import { loadThresholdsFromEnv } from "./thresholds";
import type { Severity, TrackedRepo } from "./types";
import { hitsToCounts, mergeVulnHits } from "./vuln-hits";

async function vulnsForRepo(
  accessToken: string,
  owner: string,
  name: string,
): Promise<{ severity: Severity; count: number }[]> {
  const lock =
    (await fetchRepoFile(accessToken, owner, name, "package-lock.json")) ??
    (await fetchRepoFile(accessToken, owner, name, "npm-shrinkwrap.json"));
  const req = await fetchRepoFile(accessToken, owner, name, "requirements.txt");
  const cargo = await fetchRepoFile(accessToken, owner, name, "Cargo.lock");
  const goSum = await fetchRepoFile(accessToken, owner, name, "go.sum");
  const gem = await fetchRepoFile(accessToken, owner, name, "Gemfile.lock");

  const packages = [
    ...(lock ? parsePackageLock(lock) : []),
    ...(req ? parseRequirementsTxt(req) : []),
    ...(cargo ? parseCargoLock(cargo) : []),
    ...(goSum ? parseGoSum(goSum) : []),
    ...(gem ? parseGemfileLock(gem) : []),
  ];

  let fromOsv: ReturnType<typeof osvToHits> = [];
  if (packages.length > 0) {
    try {
      fromOsv = osvToHits(await queryOsv(packages));
    } catch {
      fromOsv = [];
    }
  }

  const fromBot = dependabotToHits(
    await fetchDependabotAlerts(accessToken, owner, name),
  );
  return hitsToCounts(mergeVulnHits(fromOsv, fromBot));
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
  const deepBudget = new Set(refs.slice(0, 15).map((r) => r.id));
  const thresholds = loadThresholdsFromEnv();

  const tracked = await mapPool(refs, 4, async (ref) => {
    const deep = deepBudget.has(ref.id);
    const vulns = deep
      ? await vulnsForRepo(accessToken, ref.owner, ref.name)
      : [];
    const responseDays = deep
      ? await medianFirstResponseDays(accessToken, ref.owner, ref.name)
      : 0;
    const contributors = deep
      ? await activeContributorCount90d(accessToken, ref.owner, ref.name)
      : 1;
    const scores = scoreRepo(
      {
        daysSincePush: daysSince(ref.pushedAt),
        vulns,
        outdatedMajors: 0,
        medianFirstResponseDays: responseDays,
        openBacklog: ref.openIssues,
        activeContributors90d: contributors,
      },
      thresholds,
    );
    return {
      ...ref,
      scores,
      packages: [],
      snoozedUntil: null,
      medianFirstResponseDays: deep ? responseDays : null,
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
