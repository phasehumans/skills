---
name: handoff
description: Writes down where the work stands, so another agent or person can go on without this conversation. Use when the user asks for a handoff, wants to continue later or somewhere else, or moves the work to someone else.
argument-hint: '[who takes over, or what they do next]'
disable-model-invocation: true
---

# Handoff

Write for a reader who has the repository and nothing else. They do not have this conversation.

## 1. Check the real state

Do not write from memory. Run `git status`, `git log` for this branch, and the tests. What you remember and what is there can differ.

## 2. Write

```markdown
# <What this work is>

**Goal**: <what the user wants, in their words when possible>
**State**: <one sentence: what works, what does not>
**Branch**: <name, last commit, what is not committed>

## Next
1. <the very next action: file, command, what to look for>

## Decided
- <decision>, because <reason>

## Tried, did not work
- <what>, because <what happened>

## Know this first
- <a trap, a setting, a slow or flaky test>

## How to check
- `<command>`: <what it must show, and what it shows now>
```

"Tried, did not work" is the most useful part. Without it, the next one does it again.

- Link to a spec, an issue or a commit. Do not copy it.
- Mark a guess as a guess.
- Leave out secrets, and anything a reader sees at once in the code.
- Aim for one page.

## 3. Save it

Put it where the user asked. If they did not say, use a temporary folder and give them the full path. Do not commit it unless they ask.
