import type { RepoRef } from "./types";

type GhRepo = {
  id: number;
  name: string;
  full_name: string;
  html_url: string;
  language: string | null;
  stargazers_count: number;
  pushed_at: string | null;
  open_issues_count: number;
  owner: { login: string };
  private: boolean;
  fork: boolean;
};

export function authConfigured(): boolean {
  return Boolean(
    process.env.GITHUB_CLIENT_ID &&
      process.env.GITHUB_CLIENT_SECRET &&
      process.env.AUTH_SECRET,
  );
}

export async function listOwnedPublicRepos(
  accessToken: string,
): Promise<RepoRef[]> {
  const repos: RepoRef[] = [];
  let page = 1;

  while (page <= 5) {
    const url = new URL("https://api.github.com/user/repos");
    url.searchParams.set("affiliation", "owner,organization_member");
    url.searchParams.set("visibility", "public");
    url.searchParams.set("sort", "pushed");
    url.searchParams.set("per_page", "100");
    url.searchParams.set("page", String(page));

    const res = await fetch(url, {
      headers: {
        Accept: "application/vnd.github+json",
        Authorization: `Bearer ${accessToken}`,
        "X-GitHub-Api-Version": "2022-11-28",
        "User-Agent": "oss-x",
      },
      cache: "no-store",
    });

    if (!res.ok) {
      throw new Error(`GitHub repos failed: ${res.status}`);
    }

    const batch = (await res.json()) as GhRepo[];
    if (batch.length === 0) break;

    for (const r of batch) {
      if (r.fork) continue;
      repos.push({
        id: String(r.id),
        owner: r.owner.login,
        name: r.name,
        htmlUrl: r.html_url,
        language: r.language,
        stars: r.stargazers_count,
        pushedAt: r.pushed_at ?? new Date(0).toISOString(),
        openIssues: r.open_issues_count,
        openPrs: 0,
      });
    }

    if (batch.length < 100) break;
    page += 1;
  }

  return repos;
}

export function daysSince(iso: string, now = Date.now()): number {
  const t = Date.parse(iso);
  if (!Number.isFinite(t)) return 0;
  return Math.max(0, Math.floor((now - t) / 86400000));
}
