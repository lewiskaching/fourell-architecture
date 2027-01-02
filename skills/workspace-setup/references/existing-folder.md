# An existing folder

You strengthen what is there. A good structure of their own stays, even if it looks different from ours.

## 1. The limit comes first

The three questions are answered. Ask this before you read anything: "I look at this folder without changing it and then show you a plan. Which folders or files may I not read?" Put each one on its own line in `do-not-read.txt` in the folder. The tool skips them. Do not open them yourself either. A line that matches nothing stops the tool, so a typing mistake never opens a closed door.

## 2. Look

`TOOL look "FOLDER"` gives the areas, their age and every instruction file. Then read: the instruction files first, then the newest file in each area, then what the user names as important. Tell them in three sentences what you see. Then send the summary of step 2 of the setup, with what you found in it.

Find the **unit that already repeats**. The mess usually hides a real structure that grew without a skeleton. Bring that one out. Do not lay another one over it.

## 3. Give every file one role

| Role | What it is | Where it goes |
| --- | --- | --- |
| Entry | Says who we are and where things are | Merge into `AGENTS.md` |
| Rule | How something is done here | `knowledge/`, or `AGENTS.md` if it always holds |
| Original | Came from outside or is evidence | `sources/` |
| Work | Being made now | `work/<unit>/` |
| Past | Old, double or replaced | `_archive/`, never deleted |

**Before you propose a move, find out who points at the file.** Search for its name in the other files. Ask whether a program, a shared link or a colleague uses that path. If so, leave it where it is, or change every pointer in the same round.

Keep their own top folders when they work: add them as rows to "Where things go" in `AGENTS.md` instead of moving everything to `work/`. Two versions of the same fact? Show both with their dates and let the user choose. Never choose silently.

A folder that an earlier version of this library made is treated the same way. Its rules, lessons and knowledge are worth keeping. The machinery around them goes to `_archive/`.

## 4. Ask only what the folder does not tell

Use the table in step 3 of the setup. What the folder told you gets the label `found`, with the file. Put your own reading forward and let them correct it. Always ask about decisions and the stand-in, also when the folder says something about them.

## 5. The plan, point by point

At most seven points, the most useful first. For each: what gets better, what shows that it is needed, and what changes. The user chooses per point. Moves go in `plan.json` under `moves`, rewritten files in `_proposal/files/`. Every old version is kept, and each round can be reversed as a whole.

Then continue with step 5 of the setup.
