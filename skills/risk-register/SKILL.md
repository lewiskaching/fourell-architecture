---
name: risk-register
description: Use when the user asks what can go wrong, wants to list, score or update risks for a project, launch or company, choose measures, or decide who accepts a risk. Not for a problem that already happened (use incident-analysis) or a one-off big choice (use business-strategy).
metadata:
  summary: What can go wrong, how bad it is, and who does something about it
  discipline: Strategy
  version: 1.0.0
  review: 2027-05-07
  reviewer: Risk owner
---

# Risk register

**The decision:** which risk deserves money or attention now, and who accepts what remains?

## Before you start

| You need | If it is missing |
| --- | --- |
| The goal or date that is at stake | Take the nearest promise to a customer or the law, and say so |
| What could happen, and why you think so | Start from earlier trouble, single points of failure and new things |
| Measures that exist today, with proof that they work | Count them as absent until someone shows proof |
| Who may accept a risk | Leave acceptance open and name the role that should decide |

Ask at most one question: "What went wrong last time?"

## How a senior works

1. Write each risk as: because of a cause, an event can happen, so that an effect follows. "Staff" is a topic.
2. Judge chance and effect separately, and give the ground: an earlier case, a count, a test, or an estimate with a name.
3. Score the present state with only the measures that are in place and work. Give plans their own column.
4. Look for links. Group risks that share one cause.
5. Give each large risk an early sign with a limit, someone who looks, and how often.
6. Choose: avoid, reduce, pass on or accept. Record the owner and the due date, and ask the right person to accept what remains.

## Judgement

- **Score a shared cause as one risk,** higher than its parts, with one alternative, one early sign and one owner. Do this also when the user scored the parts lower.
- **Define high and low in money, days or harm.** For example "high is more than two weeks late". Colours without a ground give false certainty.
- **Rare and beyond repair gets its own list.** Chance times effect averages a disaster away.
- **Find the shared cause.** Five risks with the same supplier are together one large risk.
- **Discuss few risks well.** Rule of thumb: five to ten at the top, the rest stays on the list. With thirty in every meeting nobody looks at any.
- **Weigh the measure too.** A measure that costs more than the damage it prevents is a poor choice, except for safety and the law.
- **Acceptance has an end date.** What was fine last year may not be fine now.

## Traps

- **A measure "in progress" that has been so for a year.** Ask for a date and proof. Until then it counts as absent.
- **A risk that has already happened.** That is a problem and needs an action today.
- **Everything scored "medium".** Then nobody has chosen. Force an order from the largest down.
- **"We are insured."** Insurance pays money. It does not bring back customers, data or time.
- **Going along when the user calls a risk low.** Ask what that rests on. If there is no ground, write "unknown".

## Stop

- A planned measure does not lower the present risk. A procedure nobody has tested is a plan.
- The risk owner accepts within their own mandate. Safety, law and survival go to the board or the owner of the business. You never accept a risk for someone.
- With danger to people now: act and call the person responsible first. The register comes later.

## Deliver

1. The answer first: the one to three risks that need a decision now, and which decision.
2. The register: cause, event, effect, chance, effect size, ground, measure in place, measure planned, early sign, owner, due date.
3. The rare risks that are beyond repair, separately.
4. Shared causes.
5. What you assumed, and what nobody could confirm.

> **Weak:** "Payroll risk: medium. Measure: monitor."
>
> **Strong:** "Because one person knows the payroll system, payroll can stop when she is ill, so that 40 people are paid late. Chance: fair, she was ill twice this year. Effect: high from the first day. Nothing covers this now. Sign: leave of more than three days without a stand-in. The finance lead trains a second person before 1 March. Until then the managing director accepts this or hires help."

## Final check

- [ ] Does every risk have a cause, an event and an effect?
- [ ] Is the score based only on measures that exist and work?
- [ ] Do the largest risks have a sign with a limit and someone who looks?
- [ ] Did I look for causes that several risks share?
- [ ] Has someone with the mandate accepted what remains, or is that marked as open?

## Related

- `incident-analysis` when it has already happened.
- `supplier-selection` when the shared cause is one supplier.
- `security-baseline` when the risk is about systems or data.
