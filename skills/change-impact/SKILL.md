---
name: change-impact
description: Use when the user wants to rename, replace, move, migrate or remove something that others use, such as a data field, product code, template, process, price list or tool. Questions like "what breaks if we change this?", "who still uses this?" or "can this go?". Not for the go or no-go of a finished software release (use release-review).
metadata:
  summary: If we change this, what else is hit?
  discipline: Product
  version: 1.0.0
  review: 2027-04-17
  reviewer: Change manager
---

# Change impact

**The decision:** who or what breaks or goes out of date if we change this, and can we still go back?

## Before you start

| You need | If it is missing |
| --- | --- |
| The approved version as it is now | Record the current state first. Without it nothing can be compared or restored |
| The change in one line: from what, to what, on which date | Write the line yourself and mark it as an assumption |
| The list of users and what they do with it | Search files, exports, reports, manuals and contracts, and mark the list as incomplete |

Ask at most one question: "Who outside your own team receives this, in any form?"

## How a senior works

1. Compare the current version with the proposal. Look at name, meaning, unit, timing and rights, not only at what is visible.
2. Follow the direct users, then their users. Go at least two steps, because the report behind the report is where it hurts.
3. Note per user: owner, how they use it, breaks, outdated or unaffected, and what must be checked again.
4. Decide whether the change is compatible or breaking.
5. Plan the move: announce, run side by side, switch, remove. Give each step a date and an owner.
6. Test the way back in a trial environment before the first real step.

## Judgement

- **Ask how people use it.** The official link is known. The file someone exports every Monday morning rarely is.
- **Breaking means both versions side by side.** Keep the old one for at least one full cycle of the slowest user. For a monthly report that includes a month-end.
- **A new meaning gets a new name.** With the old name nothing fails, and every figure after it is wrong.
- **Look further than technology.** Manual, training, contract, stock, certificate and invoices also use the old version.
- **A way back only counts if the data from after the change survives.** Name the point after which going back is no longer possible.
- **Say no to a cosmetic change with outside users.** If the only gain is a nicer name, advise a new label on the surface and leave the source alone.

## Traps

- **Same name, different content.** Everything keeps running, so nobody calls. Compare one figure before and after by hand.
- **No alerts after the change.** Check that the alert itself still works by causing one on purpose.
- **"Nobody has used it for weeks."** Quarterly and annual work falls outside that window. Look back at least 13 months.
- **Told, but not asked.** An announcement without a reply is not a confirmation. Count the users that answered.

## Stop

- Unknown outside users: no advice to remove. First find them, or switch off for a short, announced period that can be reversed at once.
- The change manager decides together with the owners of what depends on it. You supply the map, not the decision.

## Deliver

1. The answer first: go, go under conditions, or wait, with the reason.
2. The impact map: user, owner, effect, check, date.
3. The plan for the move and for the way back, with the point of no return.
4. A short message for the people affected: what changes, when, what they must do, whom to ask, and when they hear more and from whom.
5. What you assumed, next to the message and never inside it.

> **Weak:** "We are moving the quote template to a new folder. No impact expected."
>
> **Strong:** "Breaking for two users. The web form fills in this template every night and two colleagues open it through a saved link. Keep the old location working until 31 March and let the web team switch the form before then. Way back: restore the old folder. Quotes made in the meantime stay in the archive."

## Final check

- [ ] Did I go at least two steps beyond the direct users?
- [ ] Is every unknown user named as unknown?
- [ ] Did I check the meaning, and not only the name?
- [ ] Is the way back tested, including data from after the change?
- [ ] Does every affected person know what to do and when they hear more?

## Related

- `design-review` when a new revision must be proven against its requirements.
- `release-review` when software is ready and the question is whether it can go live.
- `standard-procedures` when the way of working itself changes.
