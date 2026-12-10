# cypher

The Cypher monorepo.

## Layout

```
apps/       Deployable applications, one folder each
  website/  cypher.net: the Next.js site and its content API (deployed on Vercel)
```

Each app is self-contained: it has its own `package.json` and lockfile and is
installed, run and tested from its own folder. There are no root workspaces yet.

```sh
cd apps/website
npm ci
npm run dev
```

See [`apps/website/README.md`](apps/website/README.md) for its environment
variables, local database and scripts.

## Node

Use Node 26 (pinned in [`.nvmrc`](.nvmrc)); the website needs 22.18 or later.

## Deploy

The website deploys on Vercel, to the project `cypher-website` in the team
`cypher-86e65658`. The Vercel project's **Root Directory must be
`apps/website`**, so Vercel installs and builds from that folder with the app's
own `package.json` and `package-lock.json`. Set the project's Node.js version to
26.x as well, since Vercel doesn't read the root `.nvmrc`.

### GitHub Actions

Deploys run from GitHub Actions, in
[`.github/workflows/website.yml`](.github/workflows/website.yml), the same way
zauth deploys:

- Every pull request and every push to `main` runs the `check` job: typecheck,
  test and build in `apps/website`. CI has no `DATABASE_URL`, so its build skips
  the database migration.
- A push to `main` deploys to production once `check` passes. Only the head of
  `main` deploys, one deploy runs at a time, and the job then checks that
  `www.cypher.net` serves the new deployment. The CLI uploads the source, and
  Vercel builds it with the project's environment variables, so every deploy
  still migrates its database first.
- Pull request previews are off until the repository variable
  `VERCEL_PREVIEWS_ENABLED` is `true` (see below).
- `apps/website/vercel.json` sets `"git": { "deploymentEnabled": false }`, so
  Vercel's own Git integration doesn't deploy as well. Until that file exists,
  Vercel's Git integration still deploys `main` and the production job skips,
  so a commit is never deployed twice. When a secret is missing the deploy steps
  skip with a notice and CI still passes.

Production secrets live in the GitHub environment
`cypher-vercel-production-env`, which only `main` can deploy to:

| Secret | Value |
|--------|-------|
| `VERCEL_TOKEN` | A Vercel access token (vercel.com/account/tokens) scoped to the team `cypher-86e65658` |
| `VERCEL_ORG_ID` | `team_nEnZYJQQkzjVVuySBhJ1SqZ7` (the team `cypher-86e65658`) |
| `VERCEL_PROJECT_ID` | `prj_xRx1d50ZMkVTxnLxdArAALkq1uDH`. The job finds the project that serves `www.cypher.net` and deploys there; a wrong ID only raises a warning naming the right one. |

```sh
gh secret set VERCEL_TOKEN -R cypher-asi/cypher -e cypher-vercel-production-env
```

Previews need a Vercel project of their own, in a team the production token
can't reach, because they run a pull request's own code. They also need their
own database, since each build migrates one. Put `VERCEL_PREVIEW_TOKEN`,
`VERCEL_PREVIEW_ORG_ID` and `VERCEL_PREVIEW_PROJECT_ID` in the environment
`cypher-vercel-preview-env`, then set the repository variable
`VERCEL_PREVIEWS_ENABLED` to `true`.
