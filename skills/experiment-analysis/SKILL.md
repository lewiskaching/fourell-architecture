---
name: experiment-analysis
description: Use when the user reads the result of an A/B test, split test or trial with a control group, or asks who won, whether a difference is significant, how many visitors a test needs, or whether to stop early. Not for general figures without a test (use reporting) or for ad budget (use paid-ads).
metadata:
  summary: Was that A/B test a real result or just luck?
  discipline: Data
  version: 1.0.0
  review: 2027-06-12
  reviewer: Data analyst
---

# Experiment analysis

**The decision:** is the difference real, big enough to matter, and without damage elsewhere?

## Before you start

| You need | If it is missing |
| --- | --- |
| The plan: outcome, split, duration and stop rule, fixed beforehand | Report the numbers, name no winner, and call the result exploratory |
| Visitors and results per variant | Without both counts, calculate nothing |
| Period, exclusions and overlap with other tests | Assume none, and say so next to the result |
| Side effects: order value, returns, complaints | Name which one could turn the verdict |

Ask at most one question. Usually that is: "What was agreed before the test started: the outcome and the end date?"

## How a senior works

1. Check the split before you look at the result.
2. Look for overlap, visitors in both variants, and measurement faults.
3. Show per variant the count, the total, the difference in percentage points and the relative change. Give a relative change only when the base is valid.
4. Give the uncertainty with the method chosen beforehand. No method agreed? Use the quick range below and call it indicative.
5. Compare the range with the smallest difference that matters to the business.
6. Report deviations from the plan and side effects separately.

## Judgement

- **A crooked split cancels the result.** For a planned 50/50 split, take the square root of all visitors times 3.5. If the two groups differ by more, assume that assignment or counting is broken. That matches the strict limit [Microsoft's experiment team](https://www.microsoft.com/en-us/research/articles/diagnosing-sample-ratio-mismatch-in-a-b-testing/) uses.
- **Quick range for a difference in percentages:** the difference plus or minus 2 × √(p₁(1−p₁)/n₁ + p₂(1−p₂)/n₂). If zero lies inside, there is no proven difference.
- **Check the size before the start.** Visitors needed per variant are about 16 × p(1−p) ÷ d², where p is the current rate and d the smallest difference that matters, both written as 0.04 and not 4 (rule of thumb). From 4% to 4.4% takes about 38,000 per variant.
- **Say when a test is not worth it.** If that size takes more than two or three months, advise against the test: season and offer change along the way. Make a bolder change, or talk to customers.
- **Look at everything it brings in.** More orders with a lower value or more returns is no gain.
- **No difference found is not the same as equal.** It often means too few observations. Give the range: "between 1 point worse and 2 points better".

## Traps

- **Peeking and stopping as soon as it looks good.** Every extra look is another chance of a lucky hit. Stop early only for damage, at a limit chosen beforehand.
- **A win in one of twelve groups.** Without any real effect, and at the usual 5% limit, the chance that at least one looks significant is about 46%. Treat it as an idea for the next test.
- **Novelty, or a test without full weeks.** Compare the first week with the last. If the effect shrinks, it was curiosity.
- **A new main outcome after the fact.** You see it when the report opens with a number the plan does not mention.

## Stop

- Name no winner with an unreliable split, a missing plan or a test that was cut short.
- Do not repair a crooked split by reweighting. Find the cause and run the test again.
- The data analyst confirms the method. The test owner decides on the rollout.

## Deliver

1. The answer first: roll out, do not roll out, continue to the planned date, or repeat.
2. A table: visitors, results, rate per variant, difference in points, relative change, range.
3. The split check, side effects and deviations from the plan.
4. What would change the verdict, and what you assumed.

> **Weak:** "B wins with 15% more orders."
>
> **Strong:** "After the two planned weeks B gets 4.6% against 4.0%, with 10,000 visitors each. The gain lies between 0.0 and 1.2 points. You needed 0.5 to pay for the change, so B is probably better but not proven worth it. Repeat with 25,000 visitors each before you spend on the rollout."

## Final check

- [ ] Did I check the split before the result?
- [ ] Does every percentage have its counts next to it?
- [ ] Did I give a range instead of only a winner?
- [ ] Did I follow the plan, or say clearly where it was left?
- [ ] Can the analyst recalculate the result, also without the dropouts?

## Related

- `measurement-plan` when the counting or the split is broken.
- `reporting` when there is no test, only a before and after.
