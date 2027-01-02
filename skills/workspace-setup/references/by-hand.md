# By hand, without the tool

Everything works without Node.js. You do the bookkeeping yourself.

1. **Look.** List the names in the folder. Empty is new. `AGENTS.md` together with `continuity.md` is installed. Everything else is existing.
2. **Plan.** First go through the ten subjects in step 3 of the setup. Is one without a label? Then there is no plan yet. Write the full list of files you will create, change and move, and show it. That list is what the user says yes to.
3. **Apply.** Make `_archive/rounds/<date>-001/before/` first. Copy every file you are going to change to that place, on the same path. Write the list to `_archive/rounds/<date>-001/round.md`. Then do exactly what is on it. Something goes wrong? Put everything back and say so.
4. **Skills.** Copy the skill folder to `.agents/skills/<name>/`, without `evals/`. For Claude also make `.claude/skills/<name>/SKILL.md` with the same `name` and `description` and one sentence: "Read `.agents/skills/<name>/SKILL.md` from the top folder of this workspace and follow it."
5. **Check.** Go through [the standard](../../quality-manager/references/standard.md) point by point, with a file as proof.
6. **Backup.** Let the user copy the folder to another device. Together open three files from the copy and compare them.

No access to files at all, such as in a browser? Say so in one sentence. Do the conversation and the design anyway and give the files as a download or as text.
