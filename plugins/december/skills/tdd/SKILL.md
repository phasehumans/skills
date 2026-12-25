---
name: tdd
description: Builds a feature or a fix test first, one behaviour at a time. Use when the user asks for TDD, test-first or red-green-refactor, or when the expected behaviour is clear and can be checked with code.
argument-hint: '[feature or fix]'
---

# Test-driven development

One loop, repeated: write one failing test, make it pass, clean up.

## Before the first test

Choose where you test. A test belongs at a public edge: a function other code calls, an endpoint, a command, a page. It must not know how the inside works.

List the behaviours to build, smallest first. If the edge is new, or more than one place would do, show the list to the user before you start.

Find the project's test command and run it once. If it is already red, say so before you change anything.

## The loop

**Red.** Write one test for one behaviour. Run it. It must fail because the behaviour is missing. An import error or a typo is not a red test.

**Green.** Write the least code that makes it pass. If you think of another case, add it to the list. Do not build it now.

**Clean.** With all tests green, remove duplication and fix names. Run the tests again. Behaviour does not change here.

Then take the next behaviour. Do not write all the tests first: tests written before the code exists check what you imagined.

## What makes a test worth keeping

- **It reads like a rule.** "refuses a coupon after its end date", not "test validateCoupon 3".
- **The expected value comes from somewhere else**: the request, a worked example, a known answer. A test that computes the answer the same way as the code can never fail.
- **It survives a rewrite.** If a refactor breaks the test but the behaviour is the same, the test looks inside.
- **It uses real parts.** Replace only what is slow, costs money or is outside your control: the network, the clock, payments. A fake must answer like the real thing answers.
- **It fails for one reason.**

## For a bug

The first red test is the bug. Do not touch the code before you have seen it fail.

## Done when

- [ ] Every behaviour on the list has a test that you saw fail and then pass.
- [ ] The whole test command is green, not only the new file.
- [ ] No test was skipped, deleted or loosened to get there.
