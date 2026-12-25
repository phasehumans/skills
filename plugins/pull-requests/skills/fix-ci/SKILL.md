---
name: fix-ci
description: Finds out why CI is red and fixes the cause. Use when a check, a build, a workflow or a pipeline fails on a branch or a pull request.
argument-hint: '[PR, branch or run]'
---

# Fix CI

## 1. Read the real error

```bash
gh pr checks                                  # which checks are red
gh run list --branch <branch> --limit 5       # find the run
gh run view <run-id> --log-failed             # only the steps that failed
```

If the logs are too long, look for the **first** error. The ones after it are often its results.

For a check that is not GitHub Actions, open its link from `gh pr checks`.

## 2. What kind of failure is it?

Look at the base branch and at older runs of the same check:

- **It is green on the base branch**: your change did it.
- **It is red on the base branch too**: it is not yours. Tell the user. Do not hide the fix inside this pull request.
- **It passes and fails on the same commit**: it is flaky. Find out why: time, order, a shared port, the network. One new run to confirm is fine. Running it again until it is green is not a fix.
- **The setup failed**: a missing secret, a full disk, a service that is down. Pull requests from forks do not get secrets.

## 3. Make it fail on your machine

Run the same command as the workflow file, with the same version of the tools. If it passes for you, compare:

- versions of the runtime and the packages. CI installs exactly what the lock file says
- a file that you have and Git does not
- upper and lower case in file names
- time zone, language, number of processors
- environment values

## 4. Fix the cause

Do not get to green by skipping a test, making a check softer, adding `continue-on-error` or raising a timeout. If a check is wrong, say so and let the user decide.

## 5. Watch it

Push when the user asked you to, then `gh pr checks --watch`. You are done when the checks are green on the last commit, or when you told the user exactly what is still red and why.
