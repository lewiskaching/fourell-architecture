# Changelog

## 1.2.0

**The same start for everyone.** Until now the AI chose most questions itself. In three trials it never asked who the user was, and never summed up before the plan.

- **Three fixed questions, word for word:** who are you, what do you want to achieve, and why has that not worked until now. Then a summary in a fixed form, with what the folder solves and what it does not. Nothing goes on without a yes.
- **Ten subjects must have an answer before there is a plan.** Each one is labelled: said by you, found in your folder, a proposal of the AI, or still open. The tool refuses a plan while one is empty. Without Node.js this is an agreement, not a lock.
- **A fixed place to look for everything that is missing,** in the `AGENTS.md` of every folder: your own facts, skills, laws, programs and numbers each have their own source. The folder also names the skills from the library that may help you later, so a new chat offers them when the work comes up.

**Tried** with four users and two Claude models, from the first sentence to the plan. An AI played the users, so this says something about the route, not about your company. The first rounds still skipped a question now and then. With the final text, question 2 was asked word for word in 4 of 4 tries, also when the first answer already held the goal, and a skill that was missing was named in 4 of 4. ChatGPT and Gemini were not tried.

**Already have a folder?** Only the place to look for what is missing is new for you. Open your folder in your AI and paste:

```text
Get the newest version of https://github.com/lewiskaching/fourell-architecture and add what is new since my version to this folder. Show me the plan first.
```

For the AI that does this: the part "When something is missing" from `skills/workspace-setup/templates/AGENTS.md`, in place of the sentence on skills that are not here, and the last two rows of the skills table, both in the user's language; and the updated base skills. Coming from before 1.1.0? Then also what is listed there.

## 1.1.1

- **A license.** Free to use in your own company and for your own projects. Selling the library or passing it on is not allowed. What you make with it is yours. See [LICENSE.md](LICENSE.md).
- `pricing-and-unit-economics`: the official page now gives 1 January 2027 as the start of the Dutch rule on low hourly rates.

## 1.1.0

**No slop, whatever you make.** Work that looks finished but could be from anyone now has a place in the base of every folder, for text, plans, stories, images, screens and code.

- **A short part "No slop" in `AGENTS.md`,** which every new chat reads. It makes the AI open your folder first, also for one caption, and make a piece shorter instead of vaguer when facts are missing.
- **A new skill in the base, `no-slop`,** with six tests for reading back and the signs per kind of work.
- **A page for your taste, `knowledge/taste.md`:** what is recognisably yours, and what you never want to see again. Say "never again" and it is written down.
- **The weekly check finds habits.** It reports words from your own list and phrases that return in three or more texts, so also the habits that nobody has on a list yet.
- The monthly check tells you when the base of the library has grown.

**Measured.** Twelve tasks we kept closed while building: texts, plans, slides, a web page and film work, in three folders and two languages. Written by Claude Sonnet, judged blind by Claude Opus, twice.

| | Empty folder | 1.0.2 | 1.1.0 |
| --- | --- | --- | --- |
| Hollow passages per answer | 4.4 | 2.3 | 1.0 |
| Would I use this tomorrow, 0 to 10 | 1.6 | 6.6 | 7.2 |

The new version was chosen over 1.0.2 in 37 of 48 comparisons. Less is not none, and an AI was the judge. Let a person read what counts. Images and larger apps were not measured.

**Already have a folder?** Open it in your AI and paste:

```text
Get the newest version of https://github.com/lewiskaching/fourell-architecture and add what is new since my version to this folder. Show me the plan first.
```

For the AI that does this: follow "New skills and versions" in the new `quality-manager`. One round with these parts, and nothing else: the skill `no-slop` and the updated base skills; the part "No slop" and the row in the skills table, both from `skills/workspace-setup/templates/AGENTS.md`, put in the user's own `AGENTS.md` and in its language; `knowledge/taste.md` from `skills/no-slop/references/taste.md`, with only what the user or the folder really says; and its line in `knowledge/index.md`. Ask one question: which piece are you proud of, and what do you never want to see again?

## 1.0.2

- **The weekly check also warns about a private folder whose name breaks its lock,** such as "Staff [HR]". A private folder that starts with # can now be closed too, written as ./#name.

## 1.0.1

- **The weekly check no longer stays silent about a private folder without a lock.** Only a complete rule in Claude's own settings counts. Before, half a rule or a rule for another folder was enough.
- The tests now also pass on Linux.

## 1.0.0

A new start. The library is now simple, in English, and for everyone with an idea.

- **One question decides the route.** What do you want to make happen? A company, a freelancer, a creative project or a body of knowledge each get their own shape on the same base.
- **One sentence starts the installation,** in an empty folder or in one that is already in use.
- **A library of skills** for strategy, marketing, sales, customer service, finance, operations, logistics, people, legal, IT and security, product, data and creative work. Every changing rule has an official source and a quote that is checked every week.
- **A quality manager in every folder.** It checks the folder every week, repairs small things and asks about the rest.
- **A thinking partner in every folder.** It disagrees when a plan is weak and says what it would do instead.
- **A tour** of three short exercises on your own work.
- **One small program instead of seventeen,** for looking, changing, undoing, checking and backing up. It works without the program too.

A folder that was set up with an earlier version is treated as an existing folder. Your rules and knowledge stay. The old machinery moves to the archive.
