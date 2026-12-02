# oss-x

MIT. Public repo: `aprameyak/oss-x`.

Rank GitHub repos you maintain by vulns, review lag, and staleness. Fix, snooze, or confirm an issue draft. Triage works without Gemini; drafts use the free Gemini API if you want them.

## Users

People with ~5–50 repos. Not enterprise SBOM buyers. Not single-repo hobby setups.

## Behavior

1. GitHub login, pick repos  
2. Sync activity + JS/TS and Python lockfiles  
3. Vulns via OSV / GitHub advisories  
4. Per repo: debt, load, freshness → urgency  
5. Queue actions: open on GitHub, snooze, craft issue (confirm first)  
6. Optional weekly email  

One connect fills the rest. No hand-typed health forms.

## Scoring

Shown in-app.

| Signal | Meaning |
|---|---|
| Freshness | Days since push (100 within ~14d, 0 by ~180d) |
| Debt | Weighted vulns + outdated majors, capped 0–100 (critical weighted hard) |
| Load | First-response lag + backlog / active contributors (0 contributors ≠ 1) |
| Urgency | `0.45·debt + 0.35·load + 0.20·(100 − freshness)` |

Queue sort: **criticals first**, then urgency. Critical always badges. Load warns if first response > 7d or backlog > 50.

## UI

Queue first, sorted by urgency. Row = repo + why + one action. Expand for evidence. Light/dark. Shared CSS tokens for site + app. Teal accent. Plex. Say “high load”, not “burned out”.

## Flows

- First run: OAuth → select repos → sync → queue  
- Weekly: queue or email → act  
- Advisory: CVE → repos hit → open or craft issues (rate limit)  
- Craft issue: edit draft → confirm → link on row  
- Self-host: env vars, Docker later  

## Stack

Next.js, Vercel hobby ok, GitHub OAuth (App at p1), Turso free, cron, OSV + GitHub, Gemini free for drafts only, Resend free for email, React, Tailwind. No paid scanners. Self-host without Vercel documented in p0 docs.

## Safety

- Secrets only in `.env.local` / host env — never commit keys, never put them in the client bundle  
- GitHub scopes: least privilege (`read` for sync; `issues: write` only when crafting; no repo contents write in p0)  
- Gemini: server-side only, optional, free tier; drafts need an explicit confirm click; rate limit per repo  
- No silent issue creation, no auto-merge, no shelling out to user machines, no scraping private data beyond granted OAuth  
- LLM text is untrusted until the maintainer edits/confirms  
- Public-repos-first unless we clearly need private later  
- p2 “auto PRs” are **out** unless re-approved later — too easy to go wrong  

## Repo hygiene

LICENSE, README, CONTRIBUTING, CODE_OF_CONDUCT, SECURITY. CI: lint, types, tests. Dependabot. Semver tags. No code comments — none, including dummy/TODO/section banners. Issues on GitHub only.

## Scope

**p0 thin (first useful):** OAuth + repo pick + sync push/issue/PR signals → freshness/load queue, critical pin when advisories exist, open on GitHub, snooze, theme, CI, docs  

**p0 full:** + JS/TS + Python lockfiles, OSV advisories, repo detail, confirmed Gemini drafts  

**p1:** org App, more languages, Dependabot import, thresholds, README badge, email digest  

**p2:** history charts only  

**Out:** Slack, SSO/SBOM suite, silent issue bots, auto-opened PRs, anything that writes to git without a human in the loop  

## Open

- External issue workflow vs in-repo copy  

Locked for thin p0: OAuth App, public owned non-fork repos first.  

## Milestones

1. ~~Critical pin + scoring~~  
2. ~~Sample queue UI~~  
3. ~~OAuth + live fleet sync~~  
4. ~~Snooze (7d, local)~~  
5. ~~OSV advisories on lockfiles~~  
6. ~~Confirmed Gemini issue drafts~~  
7. ~~Repo detail page~~  
8. Faster sync cache (avoid double OSV fetch)  
9. Real first-response load signal  
10. Dependabot alert import  


