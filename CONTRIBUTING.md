# Contributing a skill

A skill earns its place when it makes a capable AI do better work than it does without the skill. This page says what a good skill looks like. [`skills/inventory`](skills/inventory/SKILL.md) is the example to copy.

## What goes in

Write only what a capable AI misses by itself: limits, sizes, order of work, early signs of trouble, moments to stop. Leave out general explanation. Every extra line competes for attention with the user's own rules.

- **No names.** A skill holds the profession. Company names, prices, brand and agreements belong in the user's own `knowledge/` folder.
- **No country by accident.** Mark a rule that only holds somewhere with the country or region.
- **No invented facts.** A rule that can change needs a source you opened yourself, with the date.
- **Plain English.** Short sentences. No em dashes. Someone who does not know the profession can follow it.

## The file

`skills/<name>/SKILL.md`, at most 1,000 words below the frontmatter. Lowercase name with hyphens, the same as the folder.

| Part | What it holds |
| --- | --- |
| `description` | "Use when the user ..." with the work and the questions people really ask. End with "Not for ..." when a neighbouring skill is close. At most 400 characters. |
| `metadata` | `summary` (one line for people, at most 90 characters, it ends up in the README), `discipline`, `version`, `review` (the date it must be checked again) and `reviewer` (the role that can judge it) |
| The decision | One sentence: what someone decides with the result |
| Before you start | What is needed, and what to assume when it is missing. At most one question to the user. |
| How a senior works | The steps, in the order an experienced person takes them |
| Judgement | Three to six rules with a limit or a size, and the reason |
| Traps | What goes wrong often and how you see it early |
| Current rules | Optional. Facts that change, each with a link and the date you read it |
| Stop | When to stop, and what only a person decides |
| Deliver | What the result contains, the answer first. One weak and one strong example |
| Final check | Questions with yes or no |
| Related | One to three neighbouring skills and when to switch |

Put long tables or checklists in `skills/<name>/references/` and link them from the step that needs them.

## Evidence

- `skills/<name>/evals/evals.json` holds at least three cases: `id`, `kind` (`normal`, `trap`, `missing` or `limit`), `prompt` as a user would type it, and `expect` as a list of things a good answer does. Never copy a case into the skill itself.
- `skills/<name>/evals/sources.json` holds the proof for every current rule: `rule`, `url`, `quote` (the exact words on the page, under 25 words) and `checked`. `npm run sources` tells you when a page no longer says so.

## Before you open a pull request

```sh
npm test          # format, links, names and the workspace tool
npm run build     # refreshes the skill table and the plugin files
```

Then let a fresh AI session do one case with the skill and one without. If you cannot tell the difference, the skill is not ready.
