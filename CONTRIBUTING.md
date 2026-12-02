# Contributing

## Setup

Node 22 or newer.

```sh
cp .env.example .env.local
npm ci
npm test
npm run typecheck
npm run lint
npm run build
```

Fill `.env.local` only as needed. Never commit secrets.

## Finding work

- Start with [`good first issue`](https://github.com/aprameyak/oss-x/issues?q=is%3Aissue+is%3Aopen+label%3A%22good+first+issue%22).
- Broader help: [`help wanted`](https://github.com/aprameyak/oss-x/issues?q=is%3Aissue+is%3Aopen+label%3A%22help+wanted%22).
- One open issue per pull request. Comment first if something is already assigned or has an open PR.

## Where things live

- App routes: `src/app/`
- UI bits: `src/components/`
- Scoring and helpers: `src/lib/`
- Product brief: `PRD.md`

## Pull requests

- One logical change, with tests when behavior changes.
- `npm test`, `npm run typecheck`, `npm run lint`, and `npm run build` must pass.
- Small commits. Imperative messages, e.g. `fix freshness decay edge`.
- No code comments that restate the code. No `Co-authored-by` trailers.
- Do not open GitHub issues or call Gemini from a PR unless that is the change under review — and never without an explicit confirm path.
