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

The website deploys on Vercel. The Vercel project's **Root Directory must be
`apps/website`**, so Vercel installs and builds from that folder with the app's
own `package.json` and `package-lock.json`. Set the project's Node.js version to
26.x as well, since Vercel doesn't read the root `.nvmrc`.
