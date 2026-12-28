---
name: reporting
description: Use when the user builds or explains a report, dashboard, KPI, pivot table or monthly figures, or asks why two systems show different numbers, whether a figure really rose, or what the average is. Not for the result of an A/B test (use experiment-analysis) or for planning next year (use budget-and-forecast).
metadata:
  summary: Reports and dashboards that lead to a decision
  discipline: Data
  version: 1.0.0
  review: 2027-05-23
  reviewer: Data analyst
---

# Reporting

**The decision:** which decision depends on this number, and would another definition change it?

## Before you start

| You need | If it is missing |
| --- | --- |
| The decision and who takes it | Assume the most likely one and write it above the report |
| Definition of each measure | Write the one you used next to the number |
| Period, time zone and filters | Take full months in local time and say so |
| Source and export date | Name the file and mark the date as unknown |

Ask at most one question. Usually that is: "What will you do if this number is worse than last month?"

## How a senior works

1. Fix the definition before you calculate: what counts, from which moment, in which time zone, after which corrections.
2. Write down per measure what is divided by what, the filters, date range and source.
3. Check for missing values and double rows. Count unique keys before and after every join.
4. Calculate, then rebuild one result from an independent subtotal, such as the invoices of one week.
5. Split a striking total into volume, price and mix before you name a cause.
6. Say what the data does not show.

## Judgement

- **Asked for dozens of measures? Do not build them.** Say why, and answer with the three to seven that change a decision, each with a definition, a limit and the action that follows.
- **A percentage always comes with its counts.** From 2 to 4 is a doubling and says next to nothing. Below about 30 cases, report counts and leave the percentage out (rule of thumb).
- **Compare equal periods:** as many working days, the same season, complete months. With unequal days, calculate per working day.
- **Split the change so that it adds up.** Volume effect: change in units × old price. Price effect: change in price × new units. Together they equal the change in revenue. If they do not, there is a fault in the data.
- **Cause and number are two things.** The report shows what changed. Why it changed is an assumption until someone checks it. Put it next to the figures as an assumption, never inside a sentence for customers or the board.
- **Advise against a dashboard nobody acts on.** Every measure needs an owner and a limit that leads to an action. If the user asks for dozens, propose the three to seven that change a decision (rule of thumb), and keep the rest in the source.

## Traps

- **An average of averages.** Weigh by the number per group. You see it when a small group moves the total.
- **The total rises while every group falls.** The mix has shifted. Show the groups before you explain the total.
- **A join that doubles rows.** The row count after the join is higher than before, and revenue goes up with it.
- **Two systems, two units.** One counts order lines, the other orders. Or one counts at order date, the other at payment date. Compare unique keys over the same day first.
- **The last month is not finished.** Late invoices and returns still come in. Mark it as provisional.

## Stop

- No percentage when the total to divide by is missing or covers another group.
- Do not smooth over a difference between two sources. Report both until it is explained.
- The data analyst guards the definitions. The decision maker draws the conclusion.
- Show personal data only in groups, unless something else was agreed in writing. A group of two or three people still points to a person.

## Deliver

1. The answer first, in one sentence with number, comparison and period.
2. A table with counts, definition, source and export date per measure.
3. The explanation of the difference: volume, price, mix, or still unexplained.
4. The steps, so that someone else reaches the same number.
5. What you assumed and what the data does not show.

> **Weak:** "Revenue is up 8%, thanks to the new website."
>
> **Strong:** "Revenue rose from €50,000 to €54,000. 100 extra orders added €5,000 and a lower order value took off €1,000. The new website went live in the same month. Whether it caused the extra orders does not follow from these figures."

## Final check

- [ ] Can someone else rebuild the number from what I wrote down?
- [ ] Does every percentage have its counts and its comparison?
- [ ] Did I check one result against an independent subtotal?
- [ ] Are causes marked as assumptions?
- [ ] Is the export date on it?

## Related

- `experiment-analysis` when two variants were tested against each other.
- `budget-and-forecast` when the question is about the months ahead.
- `source-verification` when the figure comes from outside.
