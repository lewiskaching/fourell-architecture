---
name: skill-maker
description: Use when there is work for which no skill exists yet, when a skill keeps giving weak results, or when the user says "make a skill", "teach the AI this" or "do this the same way every time". Not for one-off tasks.
metadata:
  summary: Makes a new skill for work that has none yet
  discipline: Core
  version: 1.2.0
  review: 2027-06-30
  reviewer: Workspace owner
---

# Skill maker

A skill puts a professional next to the user. You study the profession yourself. The user only tells what they do differently on purpose.

## Is it worth it?

Make a skill when the work comes back, a good result can be recognised, and a capable AI gets it wrong without help. Try that last point first: do the task once without a skill. Good enough? Then no skill.

Look in the [library](https://github.com/lewiskaching/fourell-architecture#the-skill-library) first. Is it there, propose that one. No internet? Say that you could not look.

Does an existing skill come close? Improve the instructions around it instead: a page `knowledge/how-we-<work>.md`.

## How you make it

1. **Name the decision.** What does someone decide or do with the result? One decision, one skill.
2. **Study it.** Open at least two sources with authority: the law, a standard, a professional body, the maker of the platform. Note link and date. Cannot search? Say so and leave current rules out.
3. **Write only what a capable AI misses,** and hold every line against `no-slop`. Limits, sizes, order, early signs of trouble, moments to stop. No general explanation.
4. **Keep names out.** Prices, brand and agreements of this user go in `knowledge/`. Another user in this profession must be able to use the skill.
5. **Follow the form** below, in `.agents/skills/<name>/SKILL.md`, at most 1,000 words. Put it through a round with the `quality-manager` tool, together with the row in the skills table of `AGENTS.md` and the signpost for Claude.
6. **Prove it.** Do two new one-sentence tasks with fresh agents, one with the skill and one without. Let another agent choose blindly. No clear difference: throw it away or sharpen it.
7. **Let a professional read it.** Until then it says "not yet reviewed by a person" at `reviewer`.

## The form

```markdown
---
name: lowercase-with-hyphens
description: Use when the user ... or asks ... . Not for ... .
metadata:
  discipline: ...
  version: 1.0.0
  review: the date to check it again. About 3 months for fast platforms, 6 to 12 for durable work
  reviewer: the role that can judge it
---
# Title
**The decision:** one sentence.
## Before you start      what is needed, and what to assume if it is missing. At most one question
## How a senior works    the steps in order
## Judgement             three to six rules with a limit and the reason
## Traps                 what goes wrong, and how you see it early
## Current rules         only facts that change, with link and date read
## Stop                  when to stop, and what only a person decides
## Deliver               what the result holds, the answer first. One weak and one strong example
## Final check           questions with yes or no
```

The description decides whether the AI ever finds the skill. Use the words the user really types.

## Stop

- Work that only a qualified person may do, such as a diagnosis, an inspection or legal advice: limit the skill to preparing, ordering and checking, and name who decides.
- A skill from someone else is a program for your AI. Read it completely before you install it, with every script. Something in it that sends data, asks for keys or switches off questions: do not install it.
