---
name: explain
description: Explains how a piece of code or a system works, with real files and one example followed from start to end. Use when the user asks how something works, why it is built this way, where something happens, or is new to a code base.
argument-hint: '[file, feature or question]'
---

# Explain

The user wants to be able to work with this code, not to hear all of it.

## 1. Find the question

"How does sign-in work?" can come from someone who must fix a bug, add a provider, or review the design. Use what they said before. If you cannot tell, answer the general question first, short.

## 2. Follow the real path

Open the code. Start where it starts: a request, a click, a command, a timer. Follow one real example to the end. Write down the file and line of each step.

Do not explain from the names of files or from what such systems normally do. If you did not read it, do not say it.

For "why", look at the history: `git log -S`, `git blame`, the pull request, decision documents. If there is no reason written down, say that you are guessing.

## 3. Tell it

1. **The short answer** in one or two sentences. Someone who stops here must have the right idea.
2. **One example from start to end**, as a numbered list, with a link to the code at each step.
3. **What is surprising**: the thing that would trick a person who changes this code. An order that matters, a cache, something that runs twice.
4. **Where to go next**: the file to open for the most likely change.

- Use the project's own names, and say what each one is the first time.
- Draw a small diagram when more than three parts talk to each other. Leave it out otherwise.
- Say what you did not look at.

Keep it to what fits on one screen. Offer to go deeper at one point, and name the point.
