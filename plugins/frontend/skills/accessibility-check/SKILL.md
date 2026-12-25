---
name: accessibility-check
description: Finds and fixes what stops people with a keyboard, a screen reader or low vision from using a page. Use when the user asks about accessibility, a11y, WCAG, contrast, focus or screen readers, or when building forms, dialogs and menus.
argument-hint: '[page or component]'
---

# Accessibility check

An automatic tool finds perhaps a third of the problems. Use it, then use the page yourself.

## 1. The quick pass

If the project has axe, Lighthouse or a lint plugin for this, run it. If not, go on by hand.

For colours, use the helper. It is relative to this skill's folder:

```bash
bun scripts/contrast.mts "#9A9998" "#1D1D1D"
```

Without Bun, use `node` 22.18 or newer in the same way.

Text needs 4.5:1. Large text (24 px, or 19 px bold), icons and borders that carry meaning need 3:1.

## 2. Put the mouse away

Use the page with Tab, Shift+Tab, Enter, Space, Escape and the arrow keys.

- Can you reach and use **everything**?
- Do you always see where you are?
- Does the order follow the page?
- A dialog: focus moves in, stays in, and goes back to the button when it closes. Escape closes it.
- A menu or a tab list: the arrow keys move inside it.
- Something new appears: does focus go somewhere sensible, and not to the top of the page?

## 3. Read what a screen reader gets

Look at the accessibility tree in the browser, or list each control with its role and name.

- **Real elements first.** `<button>`, `<a href>`, `<label>`, `<dialog>`. A `div` with a click handler needs a role, a tab stop and key handling. The button has all of it for free.
- Every control has a name. An icon button needs `aria-label`.
- Every field has a label that stays when you type. A placeholder is not a label.
- An error is text next to its field, linked with `aria-describedby`, and not only red.
- One `h1`, and headings that do not skip a level.
- A picture with meaning has `alt`. A decoration has `alt=""`.
- A message that appears by itself is in a live region.

Wrong ARIA is worse than none. If a native element does the job, remove the ARIA.

## 4. Stretch it

- zoom to 200%, and a width of 320 pixels: nothing is cut off
- `prefers-reduced-motion`: large movement stops
- without colour: is the meaning still there?

## 5. Fix and report

Fix the shared component, not each place that uses it. Check again with the keyboard.

Order the list by who is stopped: cannot use it, can use it with trouble, small. For each: the place, who it stops, and the fix. Do not claim that a page "meets WCAG" after this check. Say what you checked.
