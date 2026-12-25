---
name: pr-ready
description: "Gets a branch ready for a pull request: checks the diff, runs the project's checks and writes a clear description. Use when the user asks to prepare, open or describe a pull request, or to get work ready to ship."
argument-hint: '[base branch]'
---

# Ready for a pull request

The reader of a pull request has ten minutes and no context. Make those ten minutes enough.

Commit, push or open the pull request only when the user asked for it. If they asked for a description only, stop after step 3.

## 1. Look at your own diff first

`git diff $(git merge-base origin/HEAD HEAD)` and `git status`. Remove:

- debug logs, commented-out code, scratch files
- changes that have nothing to do with this work, also reformatted lines
- secrets, keys, `.env` files, personal paths

If the diff holds two separate changes, tell the user and offer to split it.

## 2. Run the checks that CI runs

Read the CI file and the scripts of the project to find them: type check, lint, tests, build. Run them now, on the final code.

If one fails, fix it, or show that it also fails on the base branch. Never open a pull request that hides a failing check.

## 3. Write it

Follow the project's own rules and template first (`AGENTS.md`, `CONTRIBUTING.md`, `.github/pull_request_template.md`), also for the style of titles. With no template:

```markdown
<What changes for the user or the caller, and why. Two or three sentences. Link the issue.>

**How it works**: <only when the diff does not show it>

**Checked**: <what you ran and saw. Before and after pictures for a visible change>

**Look closely at**: <the one or two places where a mistake would hurt>

**To undo**: <only when a revert is not enough: a migration, a setting, sent messages>
```

- The title says the result: "Keep the cart after sign-in", not "Update cart logic".
- Do not list the files. The diff does that.
- Write "checked" only for what you ran.

## 4. Open it

Push the branch, open the pull request, and give the user the link. Then look at the checks: `gh pr checks --watch`. A pull request with a red check is not ready.
