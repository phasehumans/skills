---
name: to-tickets
description: Breaks a spec, a plan or a conversation into small tickets that can be built one by one. Use when the user asks for tickets, issues or tasks from a larger piece of work.
argument-hint: '[spec, plan or issue]'
disable-model-invocation: true
---

# To tickets

A good ticket can be picked up by someone who has read nothing else, finished in one sitting, and shown to work.

## 1. Cut from top to bottom

Each ticket gives something that can be seen or used, even if it is small. It goes through every layer it needs.

- Wrong: "add tables", "write the API", "build the page". Nothing works until the last one.
- Right: "show saved addresses", "add an address", "choose an address at checkout".

Make the first ticket the thinnest path that touches every risky part. If the idea does not work, you learn it on day one.

A change that touches the whole code base, such as a rename or a new library, does not fit this. Cut it in three: add the new way next to the old one, move the callers in groups, remove the old way.

## 2. Write each one

```markdown
### <What works after this>

<Why, in one sentence. Link the spec.>

**Behaviour**
- When <situation>, <what happens>

**Done when**
- [ ] <something to run or see, and the result>

**Needs first**: <ticket, or nothing>
**Notes**: <a trap, a decision or the place in the code to start. Only when it helps>
```

If "done when" has more than about five lines, cut the ticket again.

## 3. Check the order

- Does every ticket leave the main branch working?
- Which ones can be done at the same time? Say so.
- Take each behaviour of the spec and find its ticket. A behaviour with no ticket is lost.

## 4. Show, then create

Show the list with titles, order and what each one needs. Change it with the user.

Create the tickets only when the user agrees, in the tracker the project uses. Create them in order, so that each one can link to the tickets it needs. Follow the project's rules for labels and titles.
