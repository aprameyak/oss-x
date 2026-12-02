import { fetchRepoFile } from "./github-contents";
import { daysSince, listOwnedPublicRepos } from "./github";
import { parsePackageLock, parseRequirementsTxt } from "./lockfiles";
import { aggregateSeverities, queryOsv } from "./osv";
import { compareQueue } from "./scoring";
import { scoreRepo } from "./score-repo";
import type { TrackedRepo } from "./types";

async function vulnsForRepo(
  accessToken: string,
  owner: string,
  name: string,
): Promise<{ severity: import("./types").Severity; count: number }[]> {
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

export async function syncFleetFromGitHub(
  accessToken: string,
): Promise<TrackedRepo[]> {
  const refs = await listOwnedPublicRepos(accessToken);
  const vulnBudget = new Set(refs.slice(0, 15).map((r) => r.id));

  const tracked: TrackedRepo[] = [];
  for (const ref of refs) {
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
    tracked.push({
      ...ref,
      scores,
      packages: [],
      snoozedUntil: null,
    });
  }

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
