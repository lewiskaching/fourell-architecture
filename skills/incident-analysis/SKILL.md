---
name: incident-analysis
description: Use when something is down, broke, leaked or was hacked, during the trouble or afterwards. Covers what to do first, a message to the people affected, the timeline, the root cause, a post mortem and preventing a repeat. For a possible leak of personal data, use privacy-and-gdpr as well.
metadata:
  summary: What happened, why, and how to stop it coming back
  discipline: IT and security
  version: 1.0.0
  review: 2027-04-25
  reviewer: Incident coordinator
---

# Incident analysis

**The decision:** what must stay stable now, and what must change so that this cannot get this far again?

## Before you start

| You need | If it is missing |
| --- | --- |
| Is it still going on? | Assume yes, and give the first steps before any analysis |
| What users notice, and since when | Use the first report as the start and mark it "earliest known" |
| Observations with time and source, names removed | Build the line from messages and logs, mark each item confirmed or not |
| Is personal data involved? | Treat it as possible until someone rules it out |

One question at most: "Is it still happening?"

## How a senior works

1. **Restore first, explain later.** Before a restart or reset, save what you see: screenshots, logs, times. Recovery wipes evidence.
2. **Start the clocks in parallel.** Possible personal data: warn the privacy officer now, not after the analysis.
3. **Tell the people affected** what they notice, what still works, what they should do, and when they hear more from whom. Leave the cause out until it is proven.
4. **Make one timeline in one time zone:** time, observation, source, confirmed or not.
5. **Keep three columns apart:** effect, possible cause, evidence. Write next to each cause what would prove it wrong.
6. **Look for several contributions:** the trigger, the weak spot, the signal that was missed, the call that came late.
7. **Agree actions** with an owner, a date and a result you can measure.

## Judgement

- **Never write down a cause because someone dictates it.** Record the times as facts and the cause as a hypothesis. Ask for the logs, for other changes, and whether going back solved it.
- **"Human error" is where the analysis starts.** Ask how one action could cause this, and why nobody saw it.
- **Choose measures that make the mistake impossible or visible.** If every action is "train" or "pay more attention", you are not finished.
- **Three actions that get done beat fifteen on a list** (rule of thumb). Take the ones that would have stopped or shortened this incident.
- **Fit the depth to the damage.** Ten minutes without loss: half a page. A repeat, lost data or lost money: the full analysis.
- **Do not write down a cause because someone wants to close the matter.** "Cause unknown, repeat possible, we now watch X" is an honest result.
- **Write roles, not names.** People who fear blame leave out the detail you need.

## Traps

- **It broke right after a change.** That is an order of events, not proof. Look at what kept working as well.
- **Clocks that differ.** Systems use other time zones or run minutes apart.
- **Solved by a restart.** The cause is then unknown and a repeat is likely.
- **Two stories at once.** Website, phone and mail give the same facts and the same time for the next update.
- **Analysing on Monday** while a legal period runs out in the weekend.

## Current rules

- EU: a personal data breach that must be reported goes to the authority within 72 hours after discovery, where feasible. The clock runs during the analysis. [GDPR, article 33](https://eur-lex.europa.eu/legal-content/NL/TXT/?uri=CELEX:32016R0679), read 2026-12-22.
- Netherlands: an organisation under the Cybersecurity Act (Cyberbeveiligingswet) gives an early warning of a significant incident within 24 hours, a report within 72 hours and a final report within one month after that report. This is separate from the data breach report. [NCSC](https://www.ncsc.nl/cyberbeveiligingswet-nis2/meldplicht), read 2026-12-22.

In another country, look up the local rule before you advise.

## Stop

- No claim about the cause without evidence that confirms it.
- You carry out nothing on systems. The incident coordinator leads.
- A possible data breach goes straight to the privacy officer, who decides about reporting.
- Signs of an attack: disconnect the device from the network, do not wipe it, do not contact the attacker, and call the IT specialist and the insurer. Whether to pay is never yours to advise.

## Deliver

1. During the incident: the next three steps and the message for the people affected.
2. Afterwards, on top: what happened, for whom, how long, and whether the cause is proven.
3. The timeline, with facts and hypotheses apart.
4. Actions with owner, date and measurable result.
5. For the user only: what you assumed and what still has to be confirmed.

> **Weak:** "The update broke the shop. We will be more careful next time."
>
> **Strong:** "Orders failed from 14:02 to 15:10. The update went live at 13:55. Whether it is the cause is not proven: the test shop ran the same version without errors. By Friday the shop manager gets an alarm when ten minutes pass without an order. This time a customer told us, after 40 minutes."

## Final check

- [ ] Does every line in the timeline have a source and the same time zone?
- [ ] Is every cause without proof called a hypothesis?
- [ ] Has personal data been ruled out or passed on?
- [ ] Does at least one action make the mistake impossible or visible?
- [ ] Does the message say when people hear more, and from whom?

## Related

- `privacy-and-gdpr` for a possible data breach.
- `release-review` when a new version was involved.
- `security-baseline` to close the holes you found.
