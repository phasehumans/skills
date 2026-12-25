---
name: plan
description: "Writes a plan before any code changes: what changes, in which files, in what order, and how to check it. Use when the user asks for a plan, or when a task touches several parts of the code, changes data or a public interface, or can be built in more than one sensible way."
argument-hint: '[what to build]'
---

# Plan

A plan is worth writing when it changes what gets built. Its job is to find the wrong assumption while it is still cheap.

If the session has its own plan mode, use that to show the plan. These steps say what goes in it.

## 1. Read before you decide

Change nothing yet. Find:

- the code that runs today for this feature, from the entry point to the data
- the closest thing the project already has, because the new code should look like it
- every caller of what you will change
- the tests that cover it, and the command that runs them

You are done reading when you can name the files that change and say why each one does.

## 2. Settle the open questions

List what the request does not say and the code does not answer. For each one:

- **Cheap to reverse**: choose, and write the choice in the plan.
- **Expensive to reverse** (stored data, a public interface, money, deletes): ask the user. Give two or three real options and say which one you would take and why.

Ask everything in one message. Never ask what the code can tell you.

## 3. Write the plan

```markdown
## Goal
One or two sentences: what is true when this is done.

## Decisions
- <choice>, because <reason>. Not <the other option>, because <reason>.

## Steps
1. <what changes>, in `path/file.ts`. Check: <command or action, and the result that shows it works>

## Not in this change
- <what someone could expect here, but is left out>

## Risks
- <what can go wrong>, and how we would notice
```

Rules for the steps:

- Each step leaves the project working. Build a thin path from end to end first, then widen it. Do not write all of the database, then all of the server, then all of the page.
- Each step has a check that can fail. "Review the code" is not a check.
- Name real files and functions that you have read. If a step says "probably", go back to step 1.
- Leave out a heading that has nothing to say.

## 4. Stop

Show the plan and wait for the user. Start only when they agree, or when they already told you to build it.

If you learn during the build that a decision was wrong, stop and say so. Do not bend the code to fit an old plan.
