---
name: debug
description: Finds the real cause of a bug and proves the fix. Use when something is broken, fails, throws, is slow or gives a wrong result, when a test fails or is flaky, or when a fix did not work.
argument-hint: '[error or how to reproduce it]'
---

# Debug

Most lost hours come from one mistake: a theory before a reproduction. Work in this order. Do not skip step 1 because the cause looks obvious.

Never show secrets from logs, headers or environment values. Write `<redacted>` in their place.

## 1. Make it fail on command

Find one command that fails because of this bug. Try, in this order:

1. a failing test at the level where the user sees the problem
2. a request to a running server
3. a command line call with a fixed input
4. a browser script that checks the page, the console or the network
5. a small script that calls the broken function with the real input

The command must:

- show the **same** symptom that the user described, not another error near it
- give the same answer each time
- take seconds, not minutes

For a bug that comes and goes, raise the rate: run it in a loop, run copies in parallel, fix the clock and the random seed. A failure in half of the runs is enough to work with.

**Do not go to step 2 before you have run this command and seen it fail.** If you cannot build one, say what you tried and ask for what is missing: a log, the input, or access.

## 2. Make it small

Remove input, configuration and steps one at a time. Run the command after each cut. Stop when removing anything more makes the failure go away. What is left points at the cause.

If it worked before, find the change: `git bisect run <your command>`.

## 3. Say what you think, and how to prove it wrong

Write three possible causes, most likely first. Give each one a prediction:

> If the cache is stale, then the second call fails and the first one does not.

A cause with no prediction is a guess. Test the predictions one at a time and change one thing at a time. Add a tag such as `[DBG-1]` to every temporary log, so you can find them all later.

Follow the wrong value back to the place where it first became wrong. That place is the cause. The line that threw is often only where it was noticed.

For a slow path, measure first: a timer, a profile, or the query plan. Do not improve code that you have not measured.

## 4. Fix the cause

1. Turn the small failing case into a test. Run it and see it fail.
2. Make the smallest change that removes the cause.
3. Run the test, then the command from step 1, then the tests around it.

These hide a bug and do not fix it: a catch that does nothing, a default value where the value must exist, a longer timeout, a retry. If you use one, say why it is right here.

Look for the same mistake in other places. Fix it there or name the places.

## Done when

- [ ] The command from step 1 passes, and it failed before the fix.
- [ ] A test fails without the fix. If no test can reach the bug, you said so.
- [ ] All temporary logs and scripts are gone.
- [ ] You told the user the cause in one sentence, and how you know.
