---
name: to-spec
description: Turns the conversation into a written spec that someone else could build from. Use when the user asks for a spec, a PRD or a design document, or wants what was discussed written down before the work starts.
argument-hint: '[name]'
disable-model-invocation: true
---

# To spec

A spec is for a person, or an agent, who was not in this conversation. They must be able to build the right thing and know when it is finished.

Write down what was decided. Do not start a new interview. If a missing decision would change the result, ask about it once, then write.

## 1. Collect

Go through the conversation and the code it touches. Separate three things:

- **decided** by the user
- **assumed** by you. Mark each one in the spec, so the user can correct it
- **open**

Use the project's own words for things. If there is a glossary, follow it.

## 2. Write

```markdown
# <Name>

## Problem
Who has it, what it costs them, how they get by today.

## Result
What is true for the user when this is done.

## Behaviour
1. When <situation>, <what happens>.

## Rules and limits
Permissions, sizes, times, money. Real numbers.

## Design
The parts that change and what each one is responsible for. Data that is added or changed.
Interfaces, with their exact shape when others depend on them.

## When it goes wrong
Each failure that can happen, and what the user sees.

## Not included

## Assumed and open
```

- **Every behaviour can be checked.** "Handles errors well" is not a behaviour. "When the upload fails, the file stays in the list with a Retry button" is.
- Name modules and interfaces. Do not write the code, and do not list every file: that goes out of date first.
- Leave out a heading that has nothing to say.

## 3. Check it

Read it as if you had never seen this conversation. Where would you have to guess? Fix those places.

## 4. Put it where the project keeps specs

Look for a docs folder, or issues with a spec label, and the project rules. If there is no such place, ask. Create an issue only when the user agrees.

Offer to break it into tickets.
