---
name: test-web-app
description: "Checks a running web app in a real browser: clicks through it, reads the console and takes pictures. Use when a page or a flow must be checked, when a UI bug must be reproduced, or after changing anything a user can see."
argument-hint: '[page or flow]'
---

# Test a web app

## 1. Start it

Find the start command in `package.json`, the README or `AGENTS.md`. Is it running already? Use that one, and do not stop it.

To start a server only for the check, use the helper. It waits until the address answers, runs your command and stops the server, also when your command fails:

```bash
bun scripts/with-server.mts --start "npm run dev" --url http://localhost:3000 -- bun check.ts
```

The path is relative to this skill's folder. Without Bun, use `node` 22.18 or newer in the same way. Give `--start` and `--url` more than once for a front end and a back end.

## 2. Choose the browser

- You have browser tools (Playwright MCP, a browser in your computer): use them.
- The project has Playwright: write a small script with it.
- Neither: ask before you add a package.

## 3. Look, then act

1. Open the page and wait for something that you expect to **see**, such as a heading. Do not wait a fixed time.
2. Take a picture or read the page before you click. Do not guess selectors from the code.
3. Find things like a person does: by role and name, by label, by text. Not by a CSS class.

A script to start from:

```ts
import { chromium } from 'playwright'

const browser = await chromium.launch()
const page = await browser.newPage({ viewport: { width: 1280, height: 800 } })
const problems: string[] = []
page.on('console', (m) => m.type() === 'error' && problems.push(`console: ${m.text()}`))
page.on('pageerror', (e) => problems.push(`error: ${e.message}`))
page.on('response', (r) => r.status() >= 400 && problems.push(`${r.status()} ${r.url()}`))

await page.goto('http://localhost:3000')
await page.getByRole('heading', { name: 'Orders' }).waitFor()
await page.screenshot({ path: 'orders.png', fullPage: true })

console.log(problems.length ? problems.join('\n') : 'no errors')
await browser.close()
process.exit(problems.length ? 1 : 0)
```

## 4. What to go through

- the thing that changed, from start to end, the way a user does it
- a wrong input, and the message it shows
- reload in the middle, and the back button
- a phone width of 390 pixels
- the console and the network: an error that nobody sees is still an error

**Open the pictures and look at them.** A passing script does not notice text over text.

## 5. Report

What you did, what you saw, and the pictures. For a bug: the shortest steps that show it, what happened and what should happen.

Use test accounts. Never buy, send, publish or delete something real to check a page.
