---
name: implement
description: Builds an agreed ticket, spec or plan from start to finish, one checked step at a time. Use when the user points at a ticket, an issue, a spec or a plan and asks to build it.
argument-hint: '[ticket, issue, spec or plan]'
---

# Implement

The decisions are made. Build exactly this, and show that it works.

## 1. Understand it

Read the whole ticket, what it links to, and the comments. Then read the code it touches.

Say in a few lines what will be true when you are finished. If the ticket and the code disagree, or two readings lead to different results, ask now. Do not ask about small things: choose, and report it at the end.

Run the tests once, so you know what was red before you started.

## 2. Build in slices

Take one behaviour from the ticket at a time:

1. Write a test that fails without it, when it can be tested.
2. Write the code, in the way this project already does it.
3. Run the test, the type check and the tests around it.
4. Go to the next one only when this one works.

Start with the slice that goes through the whole system. Keep the project working after each slice.

## 3. Stay inside the ticket

- Something ugly next to your change: leave it, and mention it.
- Something that blocks you: make the smallest fix, and mention it.
- The ticket turns out to be wrong: stop and tell the user what you found. Do not build something else without asking.

## 4. Finish

- Go through the ticket line by line. For each one, name the test or the action that shows it is done.
- Use the feature the way a person would, not only through the tests.
- Read your own diff from top to bottom.

Report what works now, how you checked it, what you decided yourself, and what is left. If something in the ticket is not done, say it first.
