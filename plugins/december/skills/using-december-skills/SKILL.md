---
name: using-december-skills
description: Picks the right skills for a job and the order to use them in. Use when you do not know which skill to start with, or want to see what the skills can do.
argument-hint: '[what you want to do]'
disable-model-invocation: true
---

# Using December skills

A skill is a set of steps for one job. Most jobs need one or two skills, not all of them.

## 1. Know the job

The job is: $ARGUMENTS

If that is empty, look at the conversation and at `git status`. If it is still not clear, show the table below and ask one question: "What do you want to do?"

## 2. Pick the first skill

| The user wants to | Start with | Then |
| --- | --- | --- |
| build something with several parts, or change data | `plan` | `tdd` or build it, then `verify` |
| build something small and clear | `tdd` | `verify` |
| fix something that is broken or slow | `debug` | `verify` |
| know if a change is safe | `code-review` | `debug` for each real bug |
| know if it really works | `verify` | `debug` for what fails |
| open a pull request | `pr-ready` | `code-review` |

These skills come with December. The ones below are in plugins, so look first if they are installed:

| The user wants to | Skill | Plugin |
| --- | --- | --- |
| find the weak points of an idea, or write a spec | `grill-me`, `to-spec`, `to-tickets` | `planning` |
| make CI green, answer a review, fix a merge conflict | `fix-ci`, `address-review`, `resolve-conflicts` | `pull-requests` |
| clean up code, look for security holes | `refactor`, `security-review` | `code-quality` |
| set up a repository for agents, protect its Git history | `write-agents-md`, `git-guardrails` | `code-quality` |
| check a web page in a browser | `test-web-app` | `frontend` |
| write a skill of their own | `create-skill` | `builders` |

## 3. Say it, then start

Tell the user in one line which skill you use and why. Then open that skill and follow its steps. Do not write your own version of its steps from memory: the details are why it exists.

If the best skill is not installed, do not stop. Do the job with what you have, and tell the user how to get it:

- terminal: `december plugin install <plugin>`
- December Cloud: **Settings > Connections > Plugins**
- another agent: `npx skills add trydecember/skills --skill <skill>`

## Rules

- What the user says wins over a skill. So does the project's `AGENTS.md`.
- One skill at a time. Finish its last step before you open the next one.
- A question, a typo or a one line change needs no skill. Just do it.
- `verify` is the one that people skip. If code changed, end with it.
