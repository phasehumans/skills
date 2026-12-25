---
name: code-review
description: Reviews a change for real bugs, missing requirements and broken project rules. Use when the user asks to review a diff, a branch, a commit or a pull request, or asks if a change is safe to merge.
argument-hint: '[branch, commit or PR number]'
---

# Code review

Find what will hurt when this merges. A short list of true problems is worth more than a long list of opinions.

Do not change code in a review unless the user asks for fixes.

## 1. Get the whole change

- Work in progress: `git status`, `git diff HEAD`, and the new files that Git does not track yet
- A branch: `git diff $(git merge-base origin/HEAD HEAD)...HEAD`
- A pull request: `gh pr view <number>` and `gh pr diff <number>`

If the diff is empty, or the base is not clear, ask. Do not review the wrong thing.

Then read:

- what it is meant to do: the issue, the pull request text, the user's words
- the project's rules: `AGENTS.md`, `CLAUDE.md`, `CONTRIBUTING.md`

## 2. Read past the diff

The bug is often in a line that did not change. For each changed function, open the file and the callers. Ask:

- **Does it do what was asked?** Look for a requirement that is missing, half done or not asked for.
- **What input breaks it?** Empty, zero, null, very large, twice at the same time, in the wrong order.
- **What happens when a call fails?** Is the error lost? Is the work half saved?
- **Who may do this?** Each new way to read or change data needs a check of the user and of the owner.
- **Who else used the old behaviour?** Other callers, stored data, older clients, a deploy where the old and new code run together.
- **Would the tests notice?** Break the new line in your head. If every test still passes, the test is missing.

## 3. Prove each finding

For each problem, write the exact input or state and the wrong result that follows. Then try to prove yourself wrong: read the guard, the type, the caller. Run it when you can.

Drop a finding when:

- you cannot name a case where it goes wrong
- it was there before this change, unless it is serious. Then list it apart
- it is taste, or the formatter's job

## 4. Report

Most serious first.

```markdown
**Verdict**: ready to merge | fix first | needs a decision

1. **<what is wrong>** - `path/file.ts:42`
   When <input or state>, <wrong result>. Fix: <the change>.

**Checked**: <what you ran and read>
**Not checked**: <what you could not>
```

If there is nothing to fix, say so in one line. Do not add small points to fill the list.
