---
name: release-review
description: Use when a new version of software, an app, a website or an automation is about to go live and the user asks for go or no-go, whether the tests are enough, when and to whom to release, when to stop, or how to go back. Not for finding out afterwards why it broke (use incident-analysis).
metadata:
  summary: Is this version ready to go live?
  discipline: IT and security
  version: 1.0.0
  review: 2027-04-21
  reviewer: Release manager
---

# Release review

**The decision:** do we know enough to give this version to this group, and will we notice in time when it goes wrong?

## Before you start

| You need | If it is missing |
| --- | --- |
| The exact candidate version and what changed | Ask for the change list. Without it there is no advice, only a checklist |
| Test results of that same version | Treat results of another build as not tested |
| Proof that going back works | The answer is "not yet" |
| Stop value, person who stops, group and moment | Propose them and mark them as a proposal |

One question at most: "Has going back been tested with this exact version?"

## How a senior works

1. **Compare version numbers** in the test report, the way-back test and the candidate. They must be identical.
2. **Sort the changes by the worst thing they can cause:** money, lost data, safety, login, appearance.
3. **Link every change to its proof.** A change without proof goes on top of the list.
4. **Compare with the previous version** over the same period and the same kind of users.
5. **Check the way back** (see Judgement).
6. **Propose a first group,** a stop value, the person who stops, how long you watch and the next step.
7. **Give one verdict:** go, go with conditions, or not yet. With the reason in one sentence.

## Judgement

- **Weigh the consequence, not the size.** Three lines in the payment outweigh a whole new layout.
- **Fix the stop value and the person before release.** During an outage nobody negotiates well.
- **Test going back at real size, and with data created after the release.** That data is what usually gets lost.
- **Mind the moment.** No release just before a weekend, month-end or peak without people to repair it.
- **A quiet test group proves less than it seems.** No errors among 100 users still fits a real error rate of about 3 percent (the statistical rule of three). Choose the size by the error you cannot accept.
- **No team? The same rules, smaller.** A copy of the site, one backup you really restored, a quiet weekday morning, and one hour kept free afterwards.

## Traps

- **All tests passed, on a different build.** You see it in the version number or the date of the report.
- **A test group of fans.** It misses old devices, heavy use and people who do not report anything.
- **A database change that the previous version cannot read.** The way back is then closed, even when the button exists.
- **"We already announced it."** That is pressure, not proof. Say so, and offer what can go live safely: a part, a smaller group, or a later date with a message.
- **Only counting errors.** A broken order button gives no errors, just fewer orders. Watch one number that shows the work gets done.

## Stop

- No advice to release without a tested way back.
- Some steps cannot be reversed, such as sent messages, deleted data or a changed price that customers saw. Name them, and make that step smaller or later.
- The release manager decides. The owner of the business process confirms the moment and the consequences.
- You release nothing and roll back nothing yourself.

## Deliver

1. The verdict in one sentence, with what is needed to change it.
2. A table: change, worst consequence, proof, gap.
3. The plan: group, start time, stop value, who stops, watch time, way back.
4. If users notice something: a short message with what changes, when, and where they go with problems.
5. Assumptions, apart from the plan.

> **Weak:** "All tests passed, so we can go live. Keep an eye on it."
>
> **Strong:** "Not yet. The new tax calculation was tested, going back was not. Test that on Tuesday with the candidate and orders placed after the update. Then: Wednesday 10:00, 5 percent of customers for 24 hours. Payment errors above 1 percent, last version had 0.6: the shop manager switches back."

## Final check

- [ ] Are candidate, test report and way-back test the same version?
- [ ] Is the worst consequence of each change named?
- [ ] Is the stop value fixed, with a person who may stop?
- [ ] Is there someone available after the release to repair it?
- [ ] Did I name what cannot be reversed?

## Related

- `incident-analysis` when it went wrong.
- `change-impact` when people have to work differently.
- `experiment-analysis` when you compare two versions to learn.
