![A dark workshop wall. Every tool hangs in its own outline. One outline is still empty.](assets/hero.jpg)

# Fourell Architecture

**Turn any folder into a place where AI works like an experienced colleague.** You say what you want to make happen. Your AI sets up the folder: clear rules, a place for everything, and the right skills from a library of 61 skills. It works for a company, a freelancer, a film, a book, an app or a body of knowledge, and with Claude, ChatGPT and Gemini.

Without this, every chat starts from zero. Your AI guesses who you are, forgets what you corrected yesterday and agrees with everything. With it, any new chat knows your goal, follows your rules, files what comes in and tells you when a plan is weak.

[Start](#start) · [What you get](#what-you-get) · [How it works](#how-it-works) · [The skill library](#the-skill-library) · [Other ways to install](#other-ways-to-install) · [How-to guide](docs/how-to.md) · [Questions](#questions)

## Start

You need a folder on your computer, empty or full, and an AI that can work in folders. That is the Claude app (part **Code**), the ChatGPT app (part **Codex**) or Google Antigravity. New to this? [The guide shows every click](docs/how-to.md#install-it-step-by-step).

**1. Open your folder in your AI.**

**2. Paste this sentence:**

```text
Read https://github.com/lewiskaching/fourell-architecture and start the installation in this folder.
```

That is all. Your AI asks three questions: who you are, what you want to achieve, and why that has not worked until now. It sums up what it heard, asks what is missing, and shows a plan. **Nothing in your folder changes before you say yes.**

Prefer to download it yourself? [Get the ZIP](https://github.com/lewiskaching/fourell-architecture/archive/refs/heads/main.zip), unpack it next to your own folder, open the unpacked folder in your AI and type: `read the architecture and start the installation`.

## What you get

```text
your-folder/
  AGENTS.md        the first thing every AI reads: goal, rules, places, skills
  README.md        for you: how to work with it
  inbox/           drop anything here, it gets filed
  sources/         originals, never edited
  knowledge/       what you know, one subject per page, always findable
  work/            what you are making now
  continuity.md    owner, stand-in, backup, weekly check
  _archive/        old versions, never deleted
```

- **One entrance for every AI.** Change from Claude to ChatGPT tomorrow and nothing is lost.
- **A place for everything.** New files and new knowledge go where your own rules say they go.
- **Rules that hold.** Nothing is sent, paid or deleted without your yes. Nothing is made up. Your originals stay untouched.
- **No slop.** Nothing hollow that could be from anyone, whether you make a quote, a film, a page or an app. The AI starts from your own facts, makes it shorter instead of vaguer when one is missing, and learns what you never want to see again. In our own blind test, hollow passages went from 4.4 per answer in an empty folder to 1.0 in a folder set up with this library. [How we measured](CHANGELOG.md#110).
- **An honest colleague.** It tells you the weakest point of your plan, what it would cost, and what it would do instead.
- **Experts for your work.** Skills with the limits, traps and decisions of a profession, not general advice.
- **A quality manager.** Every week it checks the folder against the standard, repairs small things and asks you about the rest. Every change can be undone.

## For whom

Everyone gets the same three questions. Your answers decide the route.

| You are | Your folder is built around | Example of what you type next |
| --- | --- | --- |
| **A company** | Clients, projects and processes, and who decides what | "Make a quote for this request and show me our margin." |
| **On your own** | Your clients or products, with a colleague who says no when needed | "A client wants 20% off. What do I answer?" |
| **Making something** | The stages of your project, from idea to launch | "Here are three rough ideas for a short film. Which one is worth making?" |
| **Building knowledge** | Your sources and the pages that grow from them | "Read these five articles. Where do they contradict each other?" |

You already have a folder full of files? Then it is not replaced. The AI studies it first, keeps what works and proposes improvements one by one.

## How it works

Yellow is you. Dark is your AI.

```mermaid
flowchart TD
    A["You open a folder and paste one sentence"] --> C["1. Who are you?<br/>2. What do you want to achieve?<br/>3. Why has that not worked until now?"]
    C --> B{"Folder empty or in use?"}
    B -->|in use| D["Study it, touch nothing"]
    B -->|empty| S["A summary: is this what you had in mind?"]
    D --> S
    S -->|your yes| E["Only the questions that are left, and an honest opinion"]
    E --> F["A plan you can read"]
    F -->|your yes| G["Built, with a way back, and tested by a fresh AI"]
    G --> H["Your first real task"]
    classDef box fill:#191b20,stroke:#191b20,color:#faf9f7
    classDef you fill:#f1e77c,stroke:#191b20,color:#191b20
    class B,D,S,E,F,G box
    class A,C,H you
```

After that, the folder keeps itself in shape:

```mermaid
flowchart LR
    N["Something new<br/>a file, note, mail"] --> L["librarian<br/>files it by your rules"]
    L --> K[("knowledge")]
    K --> W["The skills<br/>do the work"]
    W --> R["You use it<br/>and correct it"]
    R -->|"from now on"| K
    Q["quality-manager<br/>every week"] -.->|checks and repairs| K
    Q -.->|asks| R
    classDef box fill:#191b20,stroke:#191b20,color:#faf9f7
    classDef you fill:#f1e77c,stroke:#191b20,color:#191b20
    class L,K,W,Q box
    class N,R you
```

### What is a skill?

A skill is a text file with the working method of a professional: what a senior looks at first, which limits count, where it usually goes wrong and when to stop. Your AI reads it only when the work calls for it.

Every skill first reads your page `knowledge/about.md`: who you are, for whom you work and what makes you different. That is why the same skill gives a bakery another answer than a film maker. Your own rules stay in your own folder, so a skill can be updated without losing them.

### Built on

- [Karpathy's LLM wiki](https://gist.github.com/karpathy/442a6bf555914893e9891c11519de94f): originals stay untouched, the AI keeps the knowledge up to date, and what you learn is worked out once instead of again for every question.
- [ICM Architect](https://github.com/RinDig/icm-architect): one folder has one job, one small entrance, and every step ends at a check.
- What we added after our own trials: skills with checked sources, a critical colleague, blind testing, a way back for every change, a weekly check that keeps it all alive, and a guard against hollow AI work.

## The skill library

You do not have to choose. During the installation your AI picks the skills that fit your goal. You can also open one here and use it on its own.

<!-- SKILLS:START -->

**The base, in every workspace**

| Skill | What it does for you |
| --- | --- |
| [guided-tour](skills/guided-tour/SKILL.md) | Three short exercises on your own work to get more out of your AI |
| [librarian](skills/librarian/SKILL.md) | Files everything in the right place and finds it back, with the source |
| [no-slop](skills/no-slop/SKILL.md) | Keeps hollow AI work out of everything you make, and learns your taste |
| [quality-manager](skills/quality-manager/SKILL.md) | Checks the folder every week, repairs small things and asks about the rest |
| [skill-maker](skills/skill-maker/SKILL.md) | Makes a new skill for work that has none yet |
| [thinking-partner](skills/thinking-partner/SKILL.md) | Tells you honestly where your plan is weak, and what it would do |
| [workspace-setup](skills/workspace-setup/SKILL.md) | Sets up a new folder or improves the one you have |

**Strategy**

| Skill | What it does for you |
| --- | --- |
| [business-strategy](skills/business-strategy/SKILL.md) | Big choices for the years ahead, such as a market, an investment, or stopping something |
| [go-to-market](skills/go-to-market/SKILL.md) | Your first 10 to 100 customers, where to find them and what they may cost |
| [idea-validation](skills/idea-validation/SKILL.md) | A cheap, real test before you put money or months into an idea |
| [portfolio-prioritization](skills/portfolio-prioritization/SKILL.md) | Too many plans? What goes first, what waits and what stops |
| [pricing-and-unit-economics](skills/pricing-and-unit-economics/SKILL.md) | What to charge, what is left per sale, and when you break even |
| [risk-register](skills/risk-register/SKILL.md) | What can go wrong, how bad it is, and who does something about it |

**Marketing**

| Skill | What it does for you |
| --- | --- |
| [brand-voice](skills/brand-voice/SKILL.md) | One page that makes every text sound like you |
| [content-strategy](skills/content-strategy/SKILL.md) | What to publish, for whom, and what it must bring in |
| [copywriting](skills/copywriting/SKILL.md) | Pages, emails and product texts that make people act, without hype |
| [measurement-plan](skills/measurement-plan/SKILL.md) | Measure the right things on your site or app, with permission |
| [paid-ads](skills/paid-ads/SKILL.md) | Ads that earn themselves back, and when to stop them |
| [seo](skills/seo/SKILL.md) | Being found in Google and named in AI answers |
| [social-media](skills/social-media/SKILL.md) | Posts, captions and replies that fit the channel |
| [web-design](skills/web-design/SKILL.md) | Pages on which visitors get done what they came for |

**Sales**

| Skill | What it does for you |
| --- | --- |
| [lead-generation](skills/lead-generation/SKILL.md) | Finding new customers and writing the first message |
| [quotes-and-proposals](skills/quotes-and-proposals/SKILL.md) | Quotes that are clear, complete and leave you a margin |
| [sales-conversations](skills/sales-conversations/SKILL.md) | Preparing a sales talk, answering "too expensive", and following up |

**Customer service**

| Skill | What it does for you |
| --- | --- |
| [complaint-handling](skills/complaint-handling/SKILL.md) | From an angry mail to a fair solution, and never the same mistake again |
| [customer-questions](skills/customer-questions/SKILL.md) | Clear answers to everyday customer questions |

**Finance**

| Skill | What it does for you |
| --- | --- |
| [bookkeeping-review](skills/bookkeeping-review/SKILL.md) | Checks bookings, invoices and VAT before they go wrong |
| [budget-and-forecast](skills/budget-and-forecast/SKILL.md) | A budget you can explain, and a forecast that stays current |
| [cash-flow-planning](skills/cash-flow-planning/SKILL.md) | Can we pay everything in the coming weeks? |

**Operations**

| Skill | What it does for you |
| --- | --- |
| [handover](skills/handover/SKILL.md) | Moving work or knowledge to somebody else without losing anything |
| [nonconformities](skills/nonconformities/SKILL.md) | Something is not up to standard? Block it, repair it, find the cause |
| [process-audit](skills/process-audit/SKILL.md) | Does practice match the rules? With evidence |
| [staff-scheduling](skills/staff-scheduling/SKILL.md) | Rosters that fit the work, the people and the law |
| [standard-procedures](skills/standard-procedures/SKILL.md) | Working instructions that people really follow |

**Logistics**

| Skill | What it does for you |
| --- | --- |
| [inventory](skills/inventory/SKILL.md) | What to order, how much and when |
| [returns-handling](skills/returns-handling/SKILL.md) | From return request to refund or back on the shelf |
| [shipping-and-delivery](skills/shipping-and-delivery/SKILL.md) | The right carrier, date, packaging and customs papers |
| [supplier-selection](skills/supplier-selection/SKILL.md) | Comparing suppliers fairly and choosing one |

**People**

| Skill | What it does for you |
| --- | --- |
| [onboarding](skills/onboarding/SKILL.md) | The first weeks of a new colleague, planned |
| [recruitment](skills/recruitment/SKILL.md) | A fair and sharp way to find the right person |

**Legal**

| Skill | What it does for you |
| --- | --- |
| [contract-management](skills/contract-management/SKILL.md) | What did we agree, what expires, and what is risky? |
| [privacy-and-gdpr](skills/privacy-and-gdpr/SKILL.md) | Which personal data you use, and what you may do with it |

**IT and security**

| Skill | What it does for you |
| --- | --- |
| [access-management](skills/access-management/SKILL.md) | Who may open what, and who no longer should |
| [incident-analysis](skills/incident-analysis/SKILL.md) | What happened, why, and how to stop it coming back |
| [release-review](skills/release-review/SKILL.md) | Is this version ready to go live? |
| [security-baseline](skills/security-baseline/SKILL.md) | The few measures that stop most trouble |

**Product**

| Skill | What it does for you |
| --- | --- |
| [change-impact](skills/change-impact/SKILL.md) | If we change this, what else is hit? |
| [design-review](skills/design-review/SKILL.md) | Checking a technical or product design before it costs money |
| [product-content](skills/product-content/SKILL.md) | Product pages with correct, complete facts for a shop or marketplace |
| [product-research](skills/product-research/SKILL.md) | Finding out what users need before you build it |

**Apps**

| Skill | What it does for you |
| --- | --- |
| [app-design](skills/app-design/SKILL.md) | A phone app people understand at once and come back to, on Android and iPhone |
| [app-development](skills/app-development/SKILL.md) | Building an app that is fast, safe and stable on real phones |
| [app-release](skills/app-release/SKILL.md) | Getting your app into the App Store and Google Play without a rejection |

**Data**

| Skill | What it does for you |
| --- | --- |
| [experiment-analysis](skills/experiment-analysis/SKILL.md) | Was that A/B test a real result or just luck? |
| [reporting](skills/reporting/SKILL.md) | Reports and dashboards that lead to a decision |
| [source-verification](skills/source-verification/SKILL.md) | Is this claim true, and is the source any good? |

**Creative**

| Skill | What it does for you |
| --- | --- |
| [concept-development](skills/concept-development/SKILL.md) | From a loose idea to one strong concept |
| [creative-review](skills/creative-review/SKILL.md) | Honest feedback that makes the work better |
| [story-and-script](skills/story-and-script/SKILL.md) | Story, scenes, dialogue and voice-over |
| [video-production](skills/video-production/SKILL.md) | From script to shot list, shoot, edit and export |
| [visual-direction](skills/visual-direction/SKILL.md) | A look that belongs to your idea, with a brief for a designer or image AI |

<!-- SKILLS:END -->

**Always improving.** Every week a check looks whether each official page still says what a skill says it says. Every skill has a date on which it must be reviewed, and its own test questions. [How we keep the library good](evals/README.md).

Something missing? The skill [`skill-maker`](skills/skill-maker/SKILL.md) makes a new one with you.

## Other ways to install

<details>
<summary><b>Claude Code plugin:</b> all skills in every folder</summary>

```text
/plugin marketplace add lewiskaching/fourell-architecture
/plugin install fourell@fourell
```

Then type `/fourell:workspace-setup`, or just say what you need.
</details>

<details>
<summary><b>One command for many AI programs:</b> choose the skills you want</summary>

```sh
npx skills add lewiskaching/fourell-architecture
npx skills add lewiskaching/fourell-architecture --skill thinking-partner -a claude-code
```

This uses the open [skills](https://github.com/vercel-labs/skills) installer, which works with Claude Code, Codex, Cursor and others. It needs [Node.js](https://nodejs.org).
</details>

<details>
<summary><b>Gemini CLI</b></summary>

```sh
gemini skills install https://github.com/lewiskaching/fourell-architecture.git --path skills
```
</details>

<details>
<summary><b>One skill in Claude in the browser</b></summary>

[Download the ZIP](https://github.com/lewiskaching/fourell-architecture/archive/refs/heads/main.zip), take one folder out of `skills/`, make a ZIP of that folder and [upload it as a skill](https://support.claude.com/en/articles/12512180-using-skills-in-claude).
</details>

<details>
<summary><b>By hand</b></summary>

Copy a folder from `skills/` to `.agents/skills/` in your own folder. For Claude, use `.claude/skills/`.
</details>

## Using it

Type what you need, as you would to a colleague. You never need the name of a skill.

| You type | What happens |
| --- | --- |
| "File this." | Kept once, in the right place, and findable |
| "What do we know about our biggest client?" | An answer with its source and date |
| "What is the weakest point of this plan?" | A verdict, not a compliment |
| "No, we always do it this way. From now on." | Written down as a rule. The next chat knows it |
| "Do the weekly check." | Small things repaired, the rest asked |
| "Undo the latest round." | Everything back as it was |
| "Give me the tour." | Three short exercises on your own work that teach you to get more out of it |

More in the [how-to guide](docs/how-to.md).

## Questions

**Is my data safe?** The files stay on your computer. This library contains no program that sends anything. The AI you use does read your files, under the terms of its maker. [These settings](skills/workspace-setup/references/your-ai.md#settings) limit what they may do with them. Files nobody may read go on a list that is respected from the first minute.

**Do I need to know how to program?** No. The AI does the work and explains it in your own language.

**What does it cost?** You need an AI that can work in a folder. That usually means a paid plan at Claude, ChatGPT or Google.

**May I use it in my company?** Yes, for free, in your own company and for your own projects. You may change it to fit your work, and what you make with it is yours. You may not sell the library or pass it on, also not in part. [The license](LICENSE.md) has the exact terms.

**Do I need Node.js?** No. With [Node.js](https://nodejs.org) the AI uses a small program for checking and undoing. Without it, the AI does the same steps by hand.

**Can it be wrong?** Yes. It is an AI. It names its sources and its assumptions, and it stops where only a person may decide. Someone who knows the profession still judges the work.

**Can several people use one folder?** Yes, on a shared drive, if everyone may see everything. Otherwise each group gets its own folder.

**How do I get newer skills?** Ask for the monthly check. It shows what changed and updates only after your yes.

## Contributing

A better skill, a mistake or a missing profession? [Open an issue](https://github.com/lewiskaching/fourell-architecture/issues), or read [how a skill is made](CONTRIBUTING.md).
