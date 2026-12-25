---
name: verify
description: Proves that a change works by running it, and tries to break it. Use before you say that work is done, fixed or passing, after a feature or a fix, and when the user asks if something really works.
argument-hint: '[what to check]'
---

# Verify

"It should work" is not a result. A result is a command that ran and what it printed.

## 1. Write down what must be true

Take the user's request, not your code. Make a short list of claims, each one something a person could see:

- "a new user can sign in with a code"
- "an expired code shows a message and does not sign in"

## 2. Run the real thing

For each claim, use the closest way to how a person uses it:

| Change | How to check |
| --- | --- |
| page or component | open it in a browser, click through it, take a picture and look at it |
| endpoint | start the server and send the request, also without sign-in |
| command line tool | run the command in a clean folder |
| library function | call it from a small script with real input |
| database change | run it on a copy, then read the rows |
| build, config, CI | run the same command that CI runs |

Then run the project's tests, type check and lint. They show that you broke nothing else. They do not show that the new thing works.

## 3. Try to break it

Pick the ones that fit and run them:

- empty, missing, zero, negative, very long, other alphabets
- the same action twice, and two at the same time
- the call it depends on fails or is slow
- a user who must not be allowed
- data that existed before this change
- a small screen, and the keyboard only

## 4. When something fails

Fix it, then run **all** the checks again, not only the one that failed. Do not make a test weaker to get a pass.

## 5. Report

```markdown
| Claim | How I checked | Result |
| --- | --- | --- |
| <claim> | `<command>` or <action> | works / fails: <what happened> |

**Not checked**: <what, and why>
```

Only write "works" next to something you ran after the last change to the code. If you could not run it, it goes under "Not checked".
