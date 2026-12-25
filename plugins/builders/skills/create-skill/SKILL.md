---
name: create-skill
description: Writes a new skill, or improves one that does not work well. Use when the user wants to create, edit, test or fix a skill or a SKILL.md, or wants an agent to always do a task in a certain way.
argument-hint: '[what the skill should do]'
---

# Create a skill

A skill changes what an agent does. If the agent would do the same without it, you wrote a text and not a skill.

## 1. Start from a real failure

Ask, or look in the conversation:

- What did the agent do, and what should it have done?
- What does a good result look like? Get one real example.
- What would the user say when they need this? Collect their exact words.

If it is one rule for one project, it belongs in `AGENTS.md`. If a script or a lint rule can do it, write that. Say so to the user.

## 2. The description decides everything

The agent sees only the name and the description until it opens the skill. If the description does not match, nothing else counts.

> Checks a running web app in a real browser: clicks through it, reads the console and takes pictures. **Use when** a page or a flow must be checked, when a UI bug must be reproduced, or after changing anything a user can see.

- First what it does, then "Use when", with the words that users say.
- Say also when **not** to use it, if another skill is close.
- At most 1024 characters.

If only the user should start it, such as a deploy, add `disable-model-invocation: true`.

## 3. Write the steps

```text
my-skill/
  SKILL.md        the steps, under 500 lines
  references/     long detail, opened only when a step names it
  scripts/        work that must be the same each time
```

- Write what the agent does **not** know: your order, your limits, the traps. Leave out what every good model does anyway.
- Give each step an end that can be checked. "Until you have run the command and seen it fail" works. "Make sure it is good" does not.
- Give the reason for a strict rule. A rule with a reason also works in a case you did not think of.
- One good example is better than five rules.
- "You are a senior engineer" does nothing. Remove it.
- Name a file and say when to read it: "For a refund, read the file about refunds in `references/`."

`name` is lower case with hyphens, and the same as the folder.

## 4. Check the format

```bash
bun scripts/check-skill.mts path/to/my-skill
```

The script is in this skill's folder. Without Bun, use `node` 22.18 or newer in the same way.

## 5. Try it

Take three real tasks: two that need the skill, and one that is close but does not. Give each one to a fresh agent, once with the skill and once without.

- Did it open the skill by itself? If not, change the description.
- Did it open the skill for the wrong task? Make the description narrower.
- Is the result better than without it? If not, the steps do not help. Cut them or make them sharper.
- Which line did it ignore? Make it shorter, move it up, or give the reason.

Then remove every line that made no difference.

## Where to put it

`.december/skills/<name>/` or `.agents/skills/<name>/` in the project to share it with the team. `~/.december/skills/<name>/` for yourself.
