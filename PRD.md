# oss-… — product brief

**Status:** building. Repo is `oss-x` while the real `oss-<name>` is undecided.  
**License:** MIT  
**Name:** `oss-<name>` — X is still a placeholder. Prefix stays **oss-**.

---

## What this is

One tool for people who maintain a pile of GitHub repos.

Open it Monday morning and see which repos actually need you: security debt, bit-rot, or you’re falling behind on reviews. Fix it yourself, snooze it, or confirm an issue draft (Gemini free API) so someone else can help.

Not five little APIs. Not a score vanity site. A ranked queue with receipts.

---

## Who it’s for

Maintainers (or a tiny team) with roughly **5–50** repos and not enough hours.

You already get Dependabot mail and GitHub noise. You don’t need another dashboard. You need “these three first.”

Skip this if you have one repo, or if you’re buying enterprise compliance / SBOM theater.

---

## What you can do

1. Connect GitHub and pick the repos you care about.  
2. We pull activity and lockfiles (start with JS/TS + Python only).  
3. Vulns from free advisory sources (OSV / GitHub). No paid scanner required.  
4. Each repo gets three plain signals — debt, load, freshness — rolled into one urgency rank.  
5. From a row: open GitHub, snooze, or craft an issue (you always review the draft first).  
6. Optional weekly email of what moved.

Core triage works with **no** Gemini key. Issue drafting is the only AI piece, and it stays on Gemini’s **free** API. If quota dies, triage still works.

---

## How the pieces connect

Repos list is the source of truth.

- Lockfiles → packages → vulns → **debt**  
- Issue/PR timing + backlog vs active people → **load**  
- Last push → **freshness**  
- Those three → **urgency rank** on the home queue  
- Top risks can prefill issue drafts (title/body/labels). Same safety ideas as the existing reusable issue action you already have: skip near-duplicate titles, fixed label allowlist only, retry on rate limits. Maintainer hits confirm before anything is created.

Adding a repo once should fill the rest. No re-typing response times or vuln counts by hand. Manual entry is not the happy path.

---

## Old experiments

There were small Express prototypes (health log, repo list, dep list, debt log) and a reusable issue workflow. This product replaces that *job*, not by pasting five UIs into tabs. When we eventually ship, archive those repos with a pointer — not before this brief is approved. Don’t name them in public docs or commits.

---

## Scoring (keep it boring and visible)

Show the math in the app.

- **Freshness:** how recently it moved (hot if ≤ ~2 weeks; dead-ish by ~6 months).  
- **Debt:** weighted vulns (critical counts most) plus obvious major-version lag.  
- **Load:** how slow first responses are, and backlog relative to who still shows up.  
- **Urgency:** roughly half debt, a bit over a third load, rest “how stale.”  
- Critical vulns always get a hard badge even if the composite is middling.

Default load warning: response slower than ~7 days or backlog over ~50. One set of defaults — don’t ship two competing threshold stories. Users can tune later.

---

## UI

Home is the **queue**, sorted by urgency. Not a mural of cards and charts.

Each row: repo, badges, one-line why, one clear action. Expand for evidence (which packages, how slow reviews are, when it last moved).

Light and dark from day one. Shared CSS variables so the marketing page and the app don’t drift. One accent color — calm teal/ink territory. No purple glow cosplay. Type: something with a spine (Plex is fine); mono for versions and scores.

Language: “high load / capacity risk,” never “you are burned out.”

Mobile: queue must be usable; fat package tables can stay desktop-first. Email covers the “I’m on my phone” case.

---

## Main flows

**First run:** GitHub login → pick repos → sync → land on the queue. Under three minutes if GitHub cooperates.

**Weekly:** open queue or digest → top rows → fix, snooze, or craft issue → done.

**CVE day:** advisories view → which of *my* repos → open or craft issues (rate-limited).

**Craft issue:** sheet with prefilled context from the signals → edit → confirm → links back on the row. Never silent spam.

**Self-host:** clone, MIT, env vars, local or Docker. Documented after MVP, not vapor.

---

## Marketing

One landing: final `oss-<name>`, one sentence, one CTA, one real screenshot of the queue. No hero feature-card grid. Do not ship pages branded “oss-X”.

Short “how it works” (connect → rank → act). Docs for self-host, scoring, Gemini free key for issue drafts. Changelog. Link to GitHub.

Pitch shape: *shows which of your repos are rotting and helps you open the right issues before they get worse* — lead with the real `oss-` name once chosen.

---

## Stack (stay free)

- Next.js, reference host on Vercel hobby  
- GitHub OAuth now; GitHub App when orgs matter  
- Turso/libSQL free tier  
- Cron + manual sync  
- OSV + GitHub advisory APIs  
- Gemini **free** API for issue drafts only  
- Resend free tier for digest  
- React, Tailwind, shadcn  

No paid vuln product and no paid Gemini plan for MVP. Self-host without Vercel must be documented.

---

## Ship shape / OSS

MIT at the root. README, CONTRIBUTING, Contributor Covenant, SECURITY.

CI on PRs: lint, types, tests. Dependabot or Renovate. Tagged releases, changelog.

**No code comments** — clear names; behavior lives in docs and tests. Strip comment sludge from generated PRs.

Community is GitHub issues/discussions and honest labels (`good first issue`, etc.). No in-app comment product. Issues live on GitHub.

Dogfood this on your own fleet for a couple weeks before calling it launched.

---

## In / out

**In for first useful version**

- Fleet sync, JS/TS + Python lockfiles, debt/load/freshness/urgency  
- Queue + repo detail + advisories blast radius  
- Snooze, light/dark, weekly digest  
- Confirmed issue drafts on Gemini free tier  
- MIT + basic docs + CI  

**Next**

- Orgs via GitHub App, more languages, Dependabot import, custom thresholds, density/accent, README badge  

**Later / maybe**

- Auto upgrade PRs (gated hard), Slack, history charts  

**Out**

- SSO / SBOM compliance suite  
- Rewriting contributor-onboarding products into this  
- Silent AI issue bots  
- Keeping the old prototypes as the product  

---

## Risks worth caring about

GitHub rate limits — cache and prioritize hot repos.  
Advisory noise — mute and link out.  
Free Gemini quota — soft-fail, don’t brick triage.  
Scope creep into “Snyk but worse” — two ecosystems until this actually gets used.

---

## Open

- **Fill in `oss-<name>`** (X is not final — need a real second word)  
- OAuth vs GitHub App for v1  
- Public-only repos first?  
- Keep the issue workflow as an external reusable action vs folding a compatible copy into the monorepo  

---

## Build order

Ship on branches, merge when a slice works:

- `p0` — usable triage: auth, fleet sync, JS/TS + Python lockfiles, debt/load/freshness/urgency, queue, snooze, light/dark, optional Gemini free issue drafts, CI, MIT docs  
- `p1` — orgs, more languages, Dependabot import, thresholds, badge  
- `p2` — gated auto PRs, Slack, history  

Small commits. No code comments.
