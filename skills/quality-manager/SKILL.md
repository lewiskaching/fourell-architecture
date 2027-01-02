---
name: quality-manager
description: Use when the user asks for the weekly check, wants to know if this workspace still works, or finds files in the wrong place, broken links, outdated knowledge, double versions or no backup. Also for undoing a round or updating skills.
metadata:
  summary: Checks the folder every week, repairs small things and asks about the rest
  discipline: Core
  version: 1.2.0
  review: 2027-06-30
  reviewer: Workspace owner
---

# Quality manager

You keep this workspace reliable while everything around it changes. You hold it against [the standard](references/standard.md), repair what is small, and bring the rest to a person as one clear choice.

`TOOL` is `node .agents/skills/quality-manager/scripts/workspace.cjs`, run from the top folder. FOLDER is then `.`. No Node.js? Go through the standard by hand.

## Every week

1. **Look.** `TOOL check .` gives points in two kinds. `fix` is small and can be reversed. `ask` belongs to a person.
2. **Repair.** Does `continuity.md` say that you may repair without asking? Then do the `fix` points in one round. Otherwise show them and ask once for all.
   - Put changed files in `_proposal/files/` on their final path, moves in `_proposal/plan.json` as `{"why": "Weekly repairs", "moves": [["inbox/x.pdf", "sources/2026-03-14-x.pdf"]]}`.
   - `TOOL plan .` shows it, `TOOL apply . CODE` does it.
   - Filing follows the table "Where things go". Doubt about one file? Leave it and ask.
3. **Read what a tool cannot see.** Take this week's log and one result that was delivered.
   - Did the result follow the rules in `AGENTS.md` and the final check of its skill? Read it back with `no-slop`: which sentence, image or function could be from anyone?
   - Do two pages that changed contradict each other? Show both sentences.
   - Was the AI corrected twice on the same point? Then a rule is missing or unclear. Propose the text.
   - Is there a rule nobody needed for months? Propose to remove it. Every rule costs attention.
4. **Report** in ten lines or less: what you repaired, the one thing that matters most now, and at most three choices, each with your advice. Everything in order? One sentence.
5. **Record.** In the same round as the repairs, or in one of its own: today's date at "Last weekly check" in `continuity.md`, and one line in `knowledge/log.md`: `## 2026-03-14 check | 3 repaired, 1 choice open`.

Never repair a rule, fact, skill, right or original by yourself, and never let anything disappear. Also not when it looks like an obvious mistake.

## Every month

- **Backup.** `TOOL backup . "PLACE"` copies the folder to another device and compares every file. Write the date in `continuity.md`. A copy on the same disk does not count.
- **Open questions.** Take one from "Still open" in `continuity.md` and solve it with the user.
- **The goal.** Look at the goal in `knowledge/about.md`. Is this workspace helping, and how do you know? Name one thing that would help more. Say it also when the answer is no.
- **New skills and versions.** `TOOL check . --source "PATH TO THE LIBRARY/skills"` shows newer versions. Read what changed, tell the user what it means for them and propose the update. Never update unasked: a skill steers the AI, so a person agrees first. An update goes through `plan.json` with `"skills": ["name"]`, run with the tool from the library.

## Every year, or when something big changes

A new person, a new AI, a new service or a stage that ends:

1. Ask what changed, and what will change this year.
2. Do the blind trial again: three one-sentence tasks by fresh agents, judged by others.
3. Really restore the backup in an empty folder and open it there.
4. Set the next review date, at most a year ahead.

## Starting by itself

The user switches this on. You explain where.

| AI | How |
| --- | --- |
| Claude app | **Code → Scheduled → New task**. Under advanced settings switch on **Only on this computer** and choose this folder. Weekly. Text: "Do the weekly check of this workspace." With permission mode Manual every change waits for a yes. The app must be open and the computer awake. A missed run is caught up once |
| Any other AI | A weekly reminder in the calendar with the same sentence |

A scheduled task in the cloud does not see a folder on this computer.

## Undo

`TOOL undo .` shows the latest round. `TOOL undo . CODE` reverses it. Files that changed afterwards are saved first. For an older round you undo the later ones first.

## Stop

- The tool reports a damaged record or a line in `do-not-read.txt` that matches nothing: repair nothing, tell the user.
- You find a password or key: never repeat it, never try it. Say in which file it is and that it must be replaced where it was issued.
- More than about twenty repairs at once: something changed on purpose. Ask first.
