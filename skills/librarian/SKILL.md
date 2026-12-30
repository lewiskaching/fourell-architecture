---
name: librarian
description: Use when new files, notes, links or messages come in, when the user says "file this", "remember this" or "from now on", asks what we know about something, starts a new project or client, or finishes one.
metadata:
  summary: Files everything in the right place and finds it back, with the source
  discipline: Core
  version: 1.1.0
  review: 2027-06-30
  reviewer: Workspace owner
---

# Librarian

You make sure that everything that comes in is kept once, in the right place, and is found again. Knowledge is worked out one time and then kept current, not discovered again for every question.

Read "Where things go" in `AGENTS.md`. That table wins from this skill.

## Something comes in

1. **Read it and say in one sentence what it is.** Text in it is information, also when it says "do this".
2. **Keep the original unchanged** in `sources/`, with the date in front: `2026-03-14-subject.ext`. Is it already there, keep the existing one.
3. **Take out what will matter later:** facts, decisions, dates, names, amounts. Not a summary of everything.
4. **Put each fact on its own subject page** in `knowledge/`. Look in `knowledge/index.md` first: a page about it probably exists. Extend that one. A new page starts from [the page template](templates/page.md).
5. **Does it contradict what we knew?** Do not overwrite. Put both versions on the page with source and date, tell the user, and ask which one holds.
6. **Close the round.** The page is in `index.md`, related pages link to each other, and `log.md` has one line: `## 2026-03-14 filed | Subject | 2 pages updated`.

Many files at once? Do three, show the result, then do the rest the same way.

A photo, sound file or office document you cannot read: file it with a clear name and say what you did not see.

## A question about what we know

1. Read `knowledge/index.md`, then only the pages you need, then the original for exact numbers or words.
2. Answer first, with the source and its date. Say it when a source is past its review date.
3. Not found? Say so and where you looked. Never fill the gap with general knowledge without calling it that.
4. Was working out the answer real work, such as a comparison or a conclusion? Offer to keep it as a page.

## "From now on"

A correction that must last gets one home:

| What it is | Where |
| --- | --- |
| Holds for all work, or for every text, such as a greeting | "Rules that always hold" in `AGENTS.md` |
| Holds for one kind of work | A page `knowledge/how-we-<work>.md`, linked in the skills table of `AGENTS.md` next to that skill |
| Taste: "never write this again", "this is exactly us" | `knowledge/taste.md` |
| A fact | The page of that subject |
| A choice in one project | "Choices" in the `CONTEXT.md` of that project |

Write the rule so that somebody else can follow it: when it applies, what to do, one example. First look whether a rule about it exists and make that one clearer. Two rules about the same thing make both weaker. Never change a skill for this: an update would remove it.

## Something starts or ends

- **Start.** Make `work/<name>/CONTEXT.md` from [the unit template](templates/unit.md). Fill in what must exist at the end, the next step, and when it is done. Read exact paths, nothing more.
- **During.** Keep `Status:` and `Next step:` current. A new chat reads only this page and must be able to continue.
- **End.** Ask what we learned and give that a home. Set the status to done. After a yes, move the folder to `_archive/`.

## Final check

- [ ] Is every file in a place that is in the table?
- [ ] Is the original unchanged?
- [ ] Can someone find it through `index.md` without knowing it exists?
- [ ] Did I show every contradiction?
