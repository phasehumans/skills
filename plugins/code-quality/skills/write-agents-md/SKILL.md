---
name: write-agents-md
description: Writes or trims AGENTS.md (or CLAUDE.md) so coding agents work well in a repository. Use when the user wants to set up a repository for agents, has no AGENTS.md, or says that agents keep making the same mistake.
argument-hint: '[what agents get wrong]'
---

# Write AGENTS.md

An agent reads this file on every task. Each line costs attention on every task, so each line must earn it.

The test for a line: **would an agent do the wrong thing without it?** If the agent can see it in the code in a minute, leave it out.

## 1. Find out what is true

Look, do not guess:

- the commands that really work. Run them: install, start, one test, all tests, type check, lint
- the CI file: what must pass before a merge
- `git log`: the style of commits and branches
- review comments, if you can read them: what do people correct again and again?
- code that is generated or copied and must not be edited by hand
- two ways of doing the same thing: which one is the new one?

Ask the user one question: "What do agents or new people get wrong here?" Their answer is worth more than all the rest.

## 2. Write it

```markdown
# <Project>

<What it is, in one or two sentences.>

## Commands
- One test file: `<command>`
- Before you finish: `<command>`

## Where things are
- `<folder>`: <what it is for, when the name does not say it>

## Rules
- <do this>, because <reason>

## Do not
- <the expensive mistake>
```

- **Exact.** "Run `bun test path/file.test.ts`", not "test your changes".
- **Give the reason** when the rule looks strange. Then the agent can handle a case the rule did not foresee.
- **Say what to do**, not only what not to do.
- Let a tool enforce what a tool can check. A lint rule is better than a line here.
- Put long or rare topics in their own file. Write one line here that says when to read it.
- Keep it under about 150 lines.

If a file exists, keep what is still true. Show the user what you want to remove and why.

## 3. Try it

Take a small real task and follow only the file. Where did you have to guess? Fix that line.

If the project also uses an agent that reads `CLAUDE.md`, keep the text in one file and let the other one point to it.
