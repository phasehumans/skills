---
name: write-playwright-tests
description: Writes and repairs Playwright end-to-end tests that stay green for the right reason. Use when the user asks for e2e or browser tests, when a Playwright test fails or is flaky, or when a user flow needs a test.
argument-hint: '[flow or failing test]'
---

# Playwright tests

An end-to-end test is expensive. Write a few, for the flows that must not break: sign up, pay, the main thing people come for. Test the details lower down.

## Before you write

Read `playwright.config`, one good test that exists, and its helpers. Follow that way. Then **go through the flow yourself** in the browser and see what is really on the page.

## Write

```ts
import { expect, test } from '@playwright/test'

test('a customer can change the address of an open order', async ({ page }) => {
    await page.goto('/orders/1001')
    await page.getByRole('button', { name: 'Change address' }).click()
    await page.getByLabel('Street').fill('12 Hill Road')
    await page.getByRole('button', { name: 'Save' }).click()

    await expect(page.getByText('12 Hill Road')).toBeVisible()
})
```

- **Find things like a person does**: `getByRole` with a name, `getByLabel`, `getByText`. Use `getByTestId` when there is no better way. Not a CSS class, not `nth-child`.
- **Use checks that wait**: `await expect(locator).toBeVisible()`. Not `expect(await locator.isVisible()).toBe(true)`: that looks once and does not wait.
- **Never `waitForTimeout`.** Wait for what you expect to see.
- **Each test makes its own data** and can run alone, in any order, next to the others.
- Sign in once and save it with `storageState`, or through the API. Only the sign-in test uses the form.
- Replace services that you do not own with `page.route`. Keep your own server real.
- Check what the person gets, not how the page did it.

## A test that fails

```bash
npx playwright test path/file.spec.ts --trace on
npx playwright show-trace test-results/<folder>/trace.zip
```

Look at the picture at the moment it failed. Then decide: is the **app** broken, or the test? If the app is broken, you found what the test is for. Do not change the test to fit.

## A test that is flaky

Make it fail first: `--repeat-each=20 --workers=4`. The usual causes:

- it clicked before the page was ready to react. Wait for a sign of that
- two tests share a user, a row or a file
- an animation, the date, or an order that is not fixed
- a check that does not wait

More retries hide it. They do not fix it.

## Done when

- [ ] the test fails when you break the feature on purpose
- [ ] it passes with `--repeat-each=10`
- [ ] it passes in the browsers that the project uses
