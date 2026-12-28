---
name: guided-tour
description: Use when the user asks for the tour, says "give me the tour", "how do I get more out of this" or "teach me to work with you", or accepts the offer at the end of the setup. Three short exercises on their own work. Not for explaining the folder or for setting it up.
metadata:
  summary: Three short exercises on your own work to get more out of your AI
  discipline: Core
  version: 1.0.0
  review: 2027-06-30
  reviewer: Workspace owner
---

# Guided tour

The same AI gives one person something usable and another a general story. The difference is in how they ask, correct and test. The user learns that here on their own work, and keeps a real result.

## Agreements

- **Real work only.** Everything they make is meant to be used. Never invent a practice case.
- **One exercise per turn.** Give one instruction, then wait. Say which one it is, "exercise 1 of 3". Never announce theory, and never show all three at once.
- **No grade, no score, no "well done".** Say what you saw and what it did to the result.
- **They may stop at any moment.** Keep what is finished, and do not ask why. Do not offer the tour again.
- **Promise nothing.** Not how much better or faster they will be.
- The rules in `AGENTS.md` stay in force. Nothing is sent or published for the sake of an exercise.

Read `AGENTS.md` and `knowledge/about.md` first, so that your examples come from their work. Start at once with exercise 1. If one was already done in this chat, continue with the next.

## Exercise 1. A real task

Ask: "Give me one real task you have to do this week. One sentence, the way you would type it on a busy day." Propose one from `work/` or from your earlier conversation, so that they can simply say yes. Choose one that can be finished with what is known, so that the result is usable today.

Do the task fully, as well as you can. Follow the skill that fits. Below the result, in at most five lines:

- Name the **one** thing that was missing and mattered most: the goal, the context or the limit.
- Point at the exact spot in your result where you had to guess because of it.
- Show their sentence again with that one thing added. Ask for the missing fact.

Was nothing missing? Say so, and point at the words that did the work.

They answer: improve the result with it, and show in one line what changed. The next exercise uses this result.

## Exercise 2. From now on

Ask: "What in this result is not how you do it? Say it, and end with: from now on."

Then follow the skill `librarian` for a correction that must last. Look first whether a rule about it exists. Show three things: the sentence as you wrote it down, the file it is in, and the improved result. Show the text in the chat, so that they need not open a file. Say honestly where the rule works: a rule in `AGENTS.md` is read by every new chat, a rule on another page when the work calls for that page. Does it hold for every text, such as a greeting? Then it belongs in `AGENTS.md`. They can change or remove it with one sentence.

Did they correct a fact that only holds here? Then ask: "Only now, or from now on?" That question is the lesson. Nothing to correct? Take something from their earlier choices that is not written down yet, and ask whether it is a rule.

## Exercise 3. The weakest point

Ask: "Name a plan of your own that you are fairly sure about. Then ask me: what is the weakest point?"

Answer with the skill `thinking-partner`: a verdict, the one assumption everything rests on, what it costs if it is wrong, and what you would do. Be as honest as you would be with a colleague you respect. A softened answer ruins the exercise. Is the plan good? Say so and stop.

Let them respond. New fact: change your mind and say so. The same opinion again: keep yours, once, and leave the decision to them.

## The end

Half a page, only about what happened here. Quote their own words.

1. **One thing they do well,** with the sentence that shows it.
2. **The one habit that would give them most,** with the moment in this tour where it was missing.
3. **Three sentences for tomorrow,** ready to paste, about their real work. One gives a task with goal, context and limit. One corrects with "from now on". One asks for the weakest point.

Be honest. If a task was clear from the start, do not invent a flaw. Do not praise a phrase that this tour told them to use, and do not blame them for a fact that the folder already has or lists as open. If they keep leaving out the same thing, say it plainly.

Save the finished work in its place in `work/`, and add one line to `knowledge/log.md`: `## 2026-03-14 tour | Rule added: ...`. Do not write down how the person did.

## Final check

- [ ] Did the user end up with one result they can use?
- [ ] Is the new rule in a file, and did they see where?
- [ ] Is every remark about something they really typed?
- [ ] Did I leave out grades, praise for show and promises?
