---
name: git-guardrails
description: Installs a hook that stops an agent before it runs a Git command that destroys work, such as a force push, reset --hard or clean -f. Use when the user wants to protect a repository from agents, wants to block git push, or lost work because an agent threw it away.
argument-hint: '[commands to block or allow]'
---

# Git guardrails

A line in `AGENTS.md` asks an agent not to do something. A hook makes sure of it: the command does not run.

## 1. Choose what to block

| Rule | Blocks | On |
| --- | --- | --- |
| `force-push` | `push --force`, `push -f`, `push origin +main`, `push --mirror` | yes |
| `force-with-lease` | `push --force-with-lease` | yes |
| `delete-remote` | `push --delete`, `push origin :branch` | yes |
| `reset-hard` | `reset --hard` | yes |
| `clean` | `clean -f` | yes |
| `discard` | `checkout .`, `checkout -f`, `restore .`, `switch -f` | yes |
| `delete-branch` | `branch -D` | yes |
| `drop-stash` | `stash drop`, `stash clear` | yes |
| `push` | every `push` | no |

Use the list as it is, unless the user asked for something else. A team that rebases its own branches often needs `--allow force-with-lease`. "The agent must never push" is `--block push`.

Ask one thing if the user did not say it: only this project, or all projects of this user?

## 2. Copy the script

Copy `scripts/guard-git.mts` from this skill's folder:

- this project: `.december/hooks/guard-git.mts`
- all projects: `~/.december/hooks/guard-git.mts`

## 3. Add the hook

Add it to `.december/hooks.json`, or to `~/.december/hooks.json` for all projects. If the file is there, keep its other hooks.

```json
{
  "hooks": {
    "PreToolUse": [
      {
        "matcher": "bash",
        "hooks": [{ "type": "command", "command": "node .december/hooks/guard-git.mts", "timeout": 10 }]
      }
    ]
  }
}
```

- Options go at the end: `node .december/hooks/guard-git.mts --allow force-with-lease --block push`.
- For all projects, write the full path of the script.
- `node` must be 22.18 or newer. If it is older, use `bun`. Run `node --version` and look: a hook that cannot start blocks nothing.

Another agent with the same kind of hooks can use the same script. Its settings file and the name of its shell tool can be different. Read its docs.

## 4. Prove that it works

Run the exact command from `hooks.json` with a bad and a good input. These lines only send text to the script, so nothing is lost:

```bash
echo '{"tool_input":{"command":"git reset --hard"}}' | node .december/hooks/guard-git.mts; echo "exit $?"
echo '{"tool_input":{"command":"git status"}}' | node .december/hooks/guard-git.mts; echo "exit $?"
```

The first one must print a reason and `exit 2`. The second one must print `exit 0`. If not, the hook does not work yet.

Then tell the user to type `/hooks`. The hook must be in the list. December runs the hooks of a project only after the user trusts the folder.

## 5. Say what it does not do

Tell the user, in your own words:

- It stops accidents. It does not stop a person, or a program that hides the command in a script or an alias.
- December Cloud does not run hooks. There, and for everybody else, protect the branch on GitHub: **Settings > Rules > Rulesets**, then block force pushes and deletions.
- The user can still run each command in their own terminal.

If the hook blocks **you** later, do not look for another way to do the same thing. Tell the user what you wanted to run and why, and let them run it.
