# oss-x

MIT. `aprameyak/oss-x`.

Rank owned GitHub repos by vulns, review lag, and staleness. Actions: open, snooze, confirm issue draft (Gemini optional).

## Users

Maintainers with ~5–50 repos.

## Behavior

1. GitHub OAuth  
2. Sync activity + npm/pnpm/yarn, Python/Poetry, Cargo, Go, Gem, Composer lockfiles  
3. Vulns via OSV  
4. debt / load / freshness → urgency  
5. Queue: open, snooze, draft issue (confirm)  

## Scoring

| Signal | Meaning |
|---|---|
| Freshness | Days since push (100 ≤14d, 0 ≥180d) |
| Debt | Weighted vulns + outdated majors, 0–100 |
| Load | Response lag + backlog / contributors |
| Urgency | `0.45·debt + 0.35·load + 0.20·(100 − freshness)` |

Sort: criticals first, then urgency. Load flag if response > threshold (default 7d) or backlog > threshold (default 50). Tunable via env + local UI.

## UI

Triage queue. Light/dark. Shared CSS tokens. Teal accent. Plex.

## Stack

Next.js, GitHub OAuth, OSV, Gemini free (drafts only), React, Tailwind.

## Safety

- Secrets in env only, never client bundle  
- Least privilege scopes  
- Gemini server-side; create needs confirm  
- Digest only on explicit click; no silent mail  
- No silent issues, no auto PRs  
- Public owned + org-member non-forks first  

## Hygiene

LICENSE, README, CONTRIBUTING, CODE_OF_CONDUCT, SECURITY. CI. No code comments.

## Scope

**Done (thin/full p0):** OAuth, sync, scores, queue, snooze, OSV, detail, Gemini confirm drafts, CI  

**Next:** crates outdated majors  

**Later:** (none)  

**Out:** Slack, SSO/SBOM, silent bots, auto PRs  

## Milestones

1. ~~Critical pin + scoring~~  
2. ~~Sample queue UI~~  
3. ~~OAuth + live fleet sync~~  
4. ~~Snooze (7d, local)~~  
5. ~~OSV advisories on lockfiles~~  
6. ~~Confirmed Gemini issue drafts~~  
7. ~~Repo detail page~~  
8. ~~Faster sync cache~~  
9. ~~Real first-response load signal~~  
10. ~~Dependabot alert import~~
11. ~~Active contributor count~~
12. ~~Repo picker (subset of fleet)~~
13. ~~OSV + Dependabot advisory dedupe~~
14. ~~More lockfile languages (Cargo / Go / Gem)~~
15. ~~Tunable load thresholds~~
16. ~~Maintainer badge~~
17. ~~Email digest (manual Resend)~~
18. ~~Score history (local)~~
19. ~~Org membership repos + owner filter~~
20. ~~pnpm / Poetry / Composer lockfiles~~
21. ~~yarn.lock (v1)~~
22. ~~npm outdated major count~~
23. ~~GitHub App installation token (manual env)~~
24. ~~App install / setup UI~~
25. ~~Resync + copy digest~~
26. ~~PyPI outdated major count~~
27. ~~Language / sort filters + watched-first deep sync~~
28. Crates outdated majors
