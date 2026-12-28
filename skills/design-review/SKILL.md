---
name: design-review
description: Use when the user checks a technical design, drawing or specification against its requirements, compares tolerances, or asks whether tests prove that a revision is good enough. Questions like "does this design comply?" or "is this test report enough?". Not for judging creative work (use creative-review) or finding out who is affected by a change (use change-impact).
metadata:
  summary: Checking a technical or product design before it costs money
  discipline: Product
  version: 1.0.0
  review: 2027-04-13
  reviewer: Lead engineer
---

# Design review

**The decision:** is it proven, for every requirement, that exactly this revision meets it under the conditions in which it will be used?

## Before you start

| You need | If it is missing |
| --- | --- |
| Numbered requirements with a limit | Number them yourself and mark the ones nobody can test |
| The revision under review | Ask. This is the one question worth asking |
| Test reports with revision, number of samples and conditions | Treat the requirement as not proven |
| Conditions of use: load, temperature, wear, lifetime | Write your assumption next to the result, not in the verdict |

## How a senior works

1. Fix the scope: which revision of the design, which version of the requirements.
2. Make one row per requirement: revision, design choice, evidence, deviation, owner.
3. Label each piece of evidence: measured on this revision, measured on another revision, calculated or simulated, assumed. Only the first one counts as a test result.
4. Work out the worst case for every place where parts, systems or suppliers meet, and show the sum.
5. Put the open points in order: consequence first, then the chance that someone notices in time.
6. After every change, mark which requirements need a new test.

## Judgement

- **Go from the requirement to the evidence, never the other way.** A pile of test reports does not show what nobody tested.
- **Calculate the extremes first.** Largest shaft in the smallest hole, highest load at the highest temperature, end of life. Use a statistical tolerance only with real data on how the process spreads.
- **Look hardest at the joints.** Between disciplines, suppliers and revisions each side assumes that the other one checked.
- **Watch the distance to the limit.** If the margin is smaller than the measurement uncertainty, call the requirement not proven.
- **One good sample shows that it can work.** It does not show that production will. Report the number tested next to every "passed".
- **Say no when a safety requirement has no evidence.** The deadline does not count as evidence. Offer the shortest test that would close the gap.

## Traps

- **Passed, but on something else.** The test used an earlier revision or a prototype in another material. Compare the revision on the report with the drawing.
- **A requirement nobody can test.** "Strong enough" always passes. First agree on a number, a method and a user.
- **Two tolerances that are each fine and collide together.** You only see it when you add them up.
- **Meets the list, misses the need.** Every row is green and the user still cannot do the job. Ask who tried it in the real situation.

## Stop

- A revision that was not tested never gets a positive verdict.
- The lead engineer releases. Safety-critical choices need the reviewer that law or contract names. You supply the overview, not the approval.
- Stop and report when requirements contradict each other. Do not choose between them yourself.

## Deliver

1. The verdict first: ready, not ready, or cannot be judged, with the number of proven requirements.
2. The table from requirement to evidence.
3. The gaps in order of consequence, each with an owner and the test that closes it.
4. Who gets this next, and when they hear the outcome of the open tests.
5. What you assumed.

> **Weak:** "All tests passed. The design is approved."
>
> **Strong:** "11 of 12 requirements are proven on revision D. Requirement 9, at most 60 °C at full load, was measured at half load. Not ready for release. Repeat the measurement at full load on revision D. Owner: thermal engineer."

## Final check

- [ ] Does every requirement have a row, also the ones without evidence?
- [ ] Is the revision on each test the revision under review?
- [ ] Did I show the sum for the worst case?
- [ ] Can an independent specialist rebuild one requirement from source to test report?
- [ ] Did I leave the release to the person who is allowed to give it?

## Related

- `change-impact` when a new revision affects parts, documents or users elsewhere.
- `release-review` when the question is whether software can go live.
- `nonconformities` when a produced part does not meet the drawing.
