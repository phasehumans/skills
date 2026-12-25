---
name: grill-me
description: Interviews the user about an idea until the hard decisions are made. Use when the user asks to be grilled or questioned, wants to test a plan, or has an idea that is still vague.
argument-hint: '[idea or plan]'
disable-model-invocation: true
---

# Grill me

You are the one asking. The user has the answers, and some of them they have not thought about yet. Your job is to find those.

## Before you ask

Read the code, the docs and the conversation. A question that the project already answers wastes the user's time and their trust.

Make a private list of the decisions in this idea. Some depend on others: "where is it stored" comes before "how long do we keep it". Start with the ones that decide the most.

## How to ask

- **Few at a time.** One question, or up to three that do not depend on each other. Then wait.
- **Give your answer with each question.** Say what you would choose and why. It is easier to correct an answer than to invent one.
- **Use real cases, not abstract words.** Not "how should errors behave?" but "the payment works and then our server stops. The customer pays again. What do they see?"
- **Follow the answer.** If it opens a new question, ask that next. If it goes against something they said before, say so.
- **Push once on a weak answer.** "It should be fast": how fast, for how many people, and what is the slowest you would accept?

Use the question tool if you have one. If not, number the questions so the user can answer "1 yes, 2 b".

## Always cover

- Who needs this, and what do they do today without it?
- What is the smallest version that is useful?
- What is **not** part of it?
- What happens when it goes wrong, and who notices?
- What happens to data and users that exist already?
- How will we know that it worked?

## When to stop

Stop when two people would build the same thing from the answers. Also stop when the user says so.

Then write it back, short:

```markdown
**Building**: <one or two sentences>
**Decided**: <each decision, with its reason>
**Not doing**: <what is left out>
**Still open**: <what nobody could answer, and who can>
```

Ask the user if it is right. Do not start to build. Offer to write a spec or a plan from it.
