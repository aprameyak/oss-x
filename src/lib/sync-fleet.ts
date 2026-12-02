import { daysSince, listOwnedPublicRepos } from "./github";
import { compareQueue } from "./scoring";
import { scoreRepo } from "./score-repo";
import type { TrackedRepo } from "./types";

export async function syncFleetFromGitHub(
  accessToken: string,
): Promise<TrackedRepo[]> {
  const refs = await listOwnedPublicRepos(accessToken);

  return refs
    .map((ref) => {
      const scores = scoreRepo({
        daysSincePush: daysSince(ref.pushedAt),
        vulns: [],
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
    })
    .sort((a, b) =>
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
