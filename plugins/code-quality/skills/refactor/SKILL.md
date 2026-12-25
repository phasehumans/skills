---
name: refactor
description: Makes code simpler without changing what it does. Use when the user asks to refactor, clean up, simplify, split or rename code, or when code must change shape before a feature fits.
argument-hint: '[file, module or problem]'
---

# Refactor

The behaviour stays the same. Only the shape changes. If the behaviour must change too, that is a separate step and a separate commit.

## 1. Name the problem

Finish this sentence: "This code is hard to change because ...". If you cannot, there may be nothing to do. Say so.

Things that make code hard to change:

- you must read many small pieces to understand one thing
- one change needs the same edit in many places
- one function has several jobs, or flags that switch between them
- the callers must know what happens inside
- a layer that only passes calls on
- names that say something else than the code does

Long is not a problem in itself. A long function that reads from top to bottom can be better than ten small ones.

## 2. Make it safe

Run the tests that cover this code. If they are red, stop and say so.

If nothing covers it, first write tests of what the code does **now**, also when that looks wrong. If you find a bug, report it. Do not fix it inside the refactor.

## 3. Small moves

One move at a time: rename, move, extract, inline, delete. Run the tests after each one. If they fail, undo the move. Do not repair forward.

Prefer to **remove**: dead code, a parameter nobody sets, a layer with one caller, an option for a future that did not come. Join two pieces of code only when they change for the same reason, not because they look alike.

To change an interface with many callers: add the new one, move the callers, delete the old one.

## 4. Check

- The same tests pass, with the same expectations. A test you had to change is a sign that the behaviour changed.
- The code around it reads the same way as the rest of the project.
- Compare before and after. Is there less to know? If it is only different, undo it.

Report what is easier now, in one or two sentences.
