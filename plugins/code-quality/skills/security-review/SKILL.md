---
name: security-review
description: "Looks for ways that someone could misuse the code: missing permission checks, injection, leaked secrets, unsafe files and links. Use when the user asks for a security review or audit, or when a change touches sign-in, permissions, payments, uploads, webhooks or personal data."
argument-hint: '[path, diff or feature]'
---

# Security review

Think like the person who wants in. A finding needs a path from something they control to something they must not have.

Only review code that the user works on. Do not test attacks on running systems that you were not asked to test. If you find a real secret, do not print it: give the file, the line and the kind.

## 1. Draw the edges

List where outside data enters: requests, headers, uploads, webhooks, links, messages, files from a repository, text that goes to a model. List what is worth taking: accounts, money, personal data, secrets, the machine.

Look at the paths between the two lists first.

## 2. Follow each path

**Who are you, and is this yours?** The most common real hole. For each endpoint and each query with an id from the user: is there a check that this user owns this row, on the server? Look at lists, exports, updates and deletes, not only reads. Compare with a similar endpoint next to it that has the check.

**Does data become code?** SQL, shell commands, HTML, templates, file paths, regular expressions. Building a string from input is the sign. Look for parameters, argument lists and escaping.

**Where does the server go?** A link from the user that the server opens can reach internal addresses. Look for a list of allowed hosts, also after a redirect.

**Files.** `..` in a path, archives with paths or links inside, type and size checks that only the browser makes.

**Secrets.** In the code, in Git history, in logs, in error messages, in what is sent to the browser.

**Sessions and tokens.** Can they be guessed, do they end, do they stop working at sign-out? Are they compared in constant time? Can a request from another site use the cookie?

**Webhooks.** Is the signature checked on the raw body, and does a second delivery do harm?

**Limits.** Sign-in, codes, mail, anything that costs money. What happens with a thousand calls?

**Text for a model.** Can text from outside make an agent run a tool or show private data?

**Packages.** Run the audit command of the package manager. Report only what this code can reach.

## 3. Prove it

For each finding, write the request or the steps. Then look for what stops it: middleware, a type, a database rule. If something does, drop the finding.

## 4. Report

```markdown
1. **<critical | high | medium | low>: <what someone can do>** - `path/file.ts:42`
   Steps: <how>. Gets: <what>. Fix: <the change>.

**Looked at**: <paths>   **Not looked at**: <paths>
```

Rate by what they get and how easy it is. A missing header with no attack is not "high". If you found nothing, say what you checked. Do not say that the code is secure.
