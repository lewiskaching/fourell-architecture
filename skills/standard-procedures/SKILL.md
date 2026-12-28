---
name: standard-procedures
description: Use when the user wants to map, write or improve a way of working, remove double work, find a bottleneck, shorten lead time, or asks whether to automate a step. Not for checking whether people follow the rule (use process-audit) or passing work to a successor (use handover).
metadata:
  summary: Working instructions that people really follow
  discipline: Operations
  version: 1.0.0
  review: 2027-05-15
  reviewer: Process owner
---

# Standard procedures

**The decision:** which step limits the flow, and which small change proves it?

## Before you start

| You need | If it is missing |
| --- | --- |
| One real case with the date and time of every step | Draft the map from the description and mark every time as an estimate |
| Handovers, exceptions and repair work | Assume there is at least one repair loop and show where you expect it |
| Number of cases per week | Calculate per case and give no yearly savings |
| The owner of the process | Leave it open in the document, and change nothing until there is a name |

Deliver a first map before you ask anything. Then ask at most one question, usually: "Where does the work lie waiting longest?"

## How a senior works

1. Follow one real case from request to result. Note per step who does it, what comes in, what they do and who gets it next.
2. Split the lead time into working, waiting and repairing. Ask for repair work by name, because nobody mentions it unasked.
3. Find the step with the longest queue in front of it.
4. Ask of every step what breaks without it. Remove first, then combine, then automate.
5. Choose one change that can be undone within a day. Write down what you measure and the value today.
6. Write the procedure last: trigger, steps, decision points, exceptions, owner and next check date. Test it with a normal case and with one where information is missing.

## Judgement

- **Map what happens, not what is written.** The procedure, the manager and the person doing the work often describe three different processes.
- **Improve the step with the longest queue first.** Speeding up any other step only makes the pile bigger.
- **Remove work before you automate it.** A useless check becomes faster, not more useful.
- **Automating a step saves at most its working time.** Calculate that ceiling first: minutes per case times cases per week. If waiting takes most of the lead time, say that new software is not a good idea yet and attack the waiting.
- **Keep a daily procedure to one page.** This is a rule of thumb: people work from memory once they have to search. Put rare exceptions on a second page.

## Traps

- **The average hides the slow cases.** Ask for the slowest ten percent as well.
- **A check that never finds anything.** First find out why it was introduced: a law, a customer or an incident.
- **A gain that comes back next door.** The next team gets more questions or repairs. Measure that step too.
- **A document nobody opens.** Ask where people look today and put it there.

## Stop

- Do not remove a check while its reason or its owner is unknown. Propose a trial with samples next to the existing check.
- The process owner decides. Consequences for someone's tasks or appraisal go to the manager, HR and any employee representatives first.

## Deliver

1. The answer first: the limiting step and the one change to try.
2. A process map as a table: step, who, working time, waiting time, repair, what goes wrong.
3. The trial: what changes, for how long, what you measure before and after, and when you go back.
4. The procedure itself, if asked. Put your assumptions next to it, never inside it.

> **Weak:** "Our quotes take too long. A new tool will speed this up."
>
> **Strong:** "A quote takes 4 working days, of which 50 minutes is work. It waits 3 days for a price from purchasing. Try this for two weeks: purchasing shares a price list every Monday. Measure the days until sending and the number of quotes corrected afterwards. More corrections than now means going back."

## Final check

- [ ] Are working, waiting and repair time shown separately?
- [ ] Is every time either measured or marked as an estimate?
- [ ] Did someone who does the work confirm the map?
- [ ] Can the trial be undone within a day, and is it clear who decides that?

## Related

- `process-audit` to check whether the agreed way of working is followed.
- `handover` when the knowledge sits with one person who leaves.
- `change-impact` when the change touches other teams or systems.
