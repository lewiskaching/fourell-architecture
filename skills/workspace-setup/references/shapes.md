# Four shapes

Every shape has the same base. That is what makes a workspace easy to understand and easy to check.

```text
AGENTS.md         where am I, what are the rules, where does everything go
CLAUDE.md         one line that points to AGENTS.md
GEMINI.md         one line that points to AGENTS.md
README.md         for people: how to work with this folder
continuity.md     owner, stand-in, backup, weekly check, review date
inbox/            drop anything here, it gets filed
sources/          originals, never edited
knowledge/        what we know, one subject per page, with index.md and log.md
work/             what we are making now, one folder per unit
_archive/         finished or replaced, never deleted
.agents/skills/   the skills
```

The shape only decides what a **unit** in `work/` is. Look for the thing that repeats in how the user talks: a client, a project, an episode, a product, a stage.

| Shape | Choose it when | A unit in `work/` is |
| --- | --- | --- |
| **Company** | Several people or roles, work that keeps coming back | A client, project or process. More than about ten units? Then `work/<team>/<unit>/` |
| **Solo** | One person does everything for several clients or products | A client or an assignment |
| **Project** | Something with an end: a film, a book, an app, a game, an event, a product, a brand | A stage, numbered in order |
| **Knowledge** | The knowledge itself is the result: research, a study, a personal wiki | A question you are working on. Most of the life is in `knowledge/` |

Mixing is fine. A freelancer with one big film uses **solo**, and gives that film numbered stages inside its unit. Name the mix in `AGENTS.md`.

## Company

Before you build, find out whether everyone may see everything. If not, make **one workspace per group**, each with its own conversation and its own proposal, and nothing in the folder above them. A folder is not a lock: the administrator sets the access rights. Afterwards search every group's folder for names, amounts and rules of the others. That must find nothing.

People change. So the knowledge that lives in one head is the first thing to write down. Ask who that is and what they know.

## Solo

There is no colleague to say no. So the skill `thinking-partner` matters most here, and `AGENTS.md` names the two or three decisions where the AI must push back, such as price, a new assignment and saying yes too fast. The stand-in is the person who may open the folder if the user cannot.

## Project

Three to six stages, no more. Name them after what the user really does.

```text
work/
  01_explore/   CONTEXT.md   references, questions, loose ideas
  02_shape/     CONTEXT.md   one concept, chosen, with what was cut
  03_make/      CONTEXT.md   drafts and versions
  04_finish/    CONTEXT.md   the final piece, checked
  05_share/     CONTEXT.md   launch, reactions, lessons
```

Each stage has one job, reads the result of the stage before it and ends at a check by a person. Keep early stages loose: no owner tables and no reports. Creative work dies from paperwork. Two rules are enough: every choice gets one line with the reason, and nothing that was cut is thrown away.

## Knowledge

The pattern comes from [Karpathy's LLM wiki](https://gist.github.com/karpathy/442a6bf555914893e9891c11519de94f): originals stay untouched, the AI writes and maintains the pages, and a good answer becomes a page too. Choose the page types with the user, for example people, concepts, sources and open questions. `librarian` does the daily work.

## Naming

- Folders and pages: lowercase with hyphens, in the user's language.
- Files that belong to a moment: `2026-03-14-meeting-with-supplier.md`.
- Never `final`, `new` or `copy` in a name. The current version has the plain name, older ones go to `_archive/`.
- Only stages get numbers.

## What you leave out

No empty folders for later. No folder without a unit that exists today. Three real units beat seven imagined ones. If one saved instruction does the job, say so and do not build a workspace.
