---
name: vercel-deployments
description: Finds out why a Vercel deployment fails or behaves wrong, and gets a preview or a rollback done safely. Use when a Vercel build fails, a deployed page gives errors, environment variables are missing, or the user wants to deploy, promote or roll back.
argument-hint: '[deployment, error or action]'
---

# Vercel deployments

Use the Vercel CLI: `vercel`, or `npx vercel@latest`. It reads `VERCEL_TOKEN` from the environment, so never put the token on the command line. Add `--scope <team>` for a team.

If the folder has no `.vercel/project.json`, it is not linked. Ask which project it is before you run `vercel link`. Deploying from a folder that is not linked can make a new project.

## A build that fails

```bash
vercel ls                                  # find the deployment
vercel inspect <deployment url> --logs     # the build log
```

Find the first error. Then build it the same way here:

```bash
vercel pull --environment=preview          # settings and variables, into .vercel/
vercel build
```

`vercel pull` writes secrets into `.vercel/`. Check that Git ignores that folder.

If it works here and not there, compare: the Node.js version, the root directory of the project (in a monorepo this is the usual one), the install and build commands in the settings, the lock file, and upper and lower case in file names. The build machines run Linux.

## A page that fails after the deploy

```bash
vercel logs --environment production --since 1h --level error
vercel logs <deployment url> --status-code 500 --expand
vercel logs --request-id <id>              # one request
```

- **A value is undefined**: is the variable set for *this* environment? A new value works only after a new deployment. A value that the browser needs is written into the code during the build.
- **It works in the preview and not in production**: compare the variables of the two, and what each one points to.
- **Old content**: a cache. Look at the `x-vercel-cache` header, for example `HIT`, `STALE` or `MISS`.
- **A timeout**: find the slow call first. A higher limit comes after that.
- **A preview asks you to sign in**: that is deployment protection. `vercel curl` can pass it.

`vercel env ls` shows the names. Do not print the values.

## Deploy, promote, roll back

- A preview: `vercel deploy`. This is safe to do when asked.
- Production: `vercel deploy --prod`, `vercel promote <url>` and `vercel rollback <url>` change what every visitor sees. **Say exactly what will go live and wait for a yes.**

When production is broken, a rollback comes first and the search for the cause after. A rollback does not undo a database change. Check that the older code still works with the data. After a rollback, new pushes may not go live by themselves until you promote one: check it and tell the user.

After any change, open the page and read the logs of the next minutes before you say that it works.
