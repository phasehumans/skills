---
name: resolve-conflicts
description: Resolves merge, rebase and cherry-pick conflicts and keeps what both sides wanted. Use when Git reports conflicts, or when a branch must be brought up to date with its base.
---

# Resolve conflicts

A conflict is two people with two reasons. Find both reasons before you touch a line.

## 1. Look first

`git status` shows what is going on: a merge, a rebase or a cherry-pick. If there is other work that is not committed, stop and ask.

**In a rebase the sides are swapped**: "ours" is the branch you move onto, "theirs" is your own commit.

## 2. Learn what each side wanted

For each file with a conflict:

```bash
git log --merge -p -- <file>       # the commits of both sides (in a merge)
git diff --name-only --diff-filter=U
git checkout --conflict=diff3 -- <file>    # shows the text before both changes
```

The last command writes the file again, so use it before you edit. The middle part shows what the code was before. Then you see what each side changed.

## 3. Join them

- **Both changes fit together**: keep both.
- **One side moved or renamed the code, the other changed it**: make the change in the new place. This is where work gets lost most often.
- **One side deleted it, the other changed it**: find out why it was deleted.
- **They want different things**: ask the user. Do not choose for them.
- **A lock file or a generated file**: do not edit it. Take one side and run the tool that makes it.
- **Two database migrations**: keep both and check the order.

Do not take one whole side to get it over with.

## 4. Look past the markers

Git joins lines that do not touch. The result can still be wrong: a function that was renamed on one side and called on the other. After the last conflict:

1. search for left markers: `git diff --check`
2. run the type check and the tests
3. compare with both sides. Is every change from each side still there?

Then go on with the merge or the rebase, if the user asked for it. After a rebase, push with `--force-with-lease`, never `--force`, and only when the user agreed.

Tell the user which conflicts needed a choice, and what you chose.
