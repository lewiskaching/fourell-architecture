---
name: paid-ads
description: Use when the user plans, checks or scales paid ads on search, social or marketplaces, asks what a sale costs, whether ROAS or CPA is good enough, or whether to raise, move or stop budget, or wants ad copy with a test. Not for setting up tracking (use measurement-plan) or judging an A/B test (use experiment-analysis).
metadata:
  summary: Ads that earn themselves back, and when to stop them
  discipline: Marketing
  version: 1.0.0
  review: 2027-04-17
  reviewer: Campaign lead
---

# Paid ads

**The decision:** does the next euro of ad spend earn itself back, and where?

## Before you start

| You need | If it is missing |
| --- | --- |
| Spend and confirmed orders from the user's own system, same period | Use platform conversions, call them "reported", and give no cost per sale |
| Margin per order after returns, payment fees and shipping | Show break-even at two or three margins, marked as an assumption |
| Usual time between click and sale | Leave the latest week out of the verdict and say so |
| Budget limit | Advise a direction, not an amount |
| For ad copy: goal, audience and offer | Draft from the landing page and list your one assumption next to it |

Ask at most one question. Usually that is: "What do you keep from an average order after returns, payment fees and shipping?"

## How a senior works

1. Check the measurement first: period, definition of a conversion, attribution, returns, and missing costs such as agency fees.
2. Split searches for the brand name from the rest.
3. Calculate cost per confirmed order and revenue per ad euro, only when both sides cover the same period and the divisor is above zero.
4. Compare with break-even: 1 divided by the margin. At a 25% margin an ad euro must return €4 before anything is earned.
5. Look at the extra euro. Take two spending levels and divide the extra margin by the extra spend. Below 1, stop raising.
6. Propose two directions for the copy and one test: one change, a spending cap, an end date and the number that stops it.

## Judgement

- **Count what is left, not turnover.** High revenue per ad euro can still be a loss.
- **The average hides the last euro.** A healthy campaign can lose money on its latest budget increase.
- **Your own orders beat platform claims.** Each platform claims its own share, together often more than was sold. When that happens, use total spend divided by total confirmed orders as the anchor.
- **Test the sum before the launch.** Cost per click divided by the share of visitors who buy is the cost per sale. A €0.90 click at 3% is €30.
- **Say no when the sum cannot work.** If that cost is above the margin per order, say that ads are not a good idea yet. Point to what must change first: price, order value, page or offer. Count repeat purchases only when the user's own data shows them.

## Traps

- **Brand searches and retargeting inside the total.** They harvest demand that was already there and flatter the rest.
- **Unequal periods.** Another promotion, stock level or season. First make them equal.
- **Few conversions.** At equal spend, a gap smaller than twice the square root of all sales together is usually chance (rule of thumb). With 30 against 42 sales the gap is 12 and the limit 17. Put counts next to percentages.
- **Claims in the ad nobody can prove.** "Best rated" or "last places" goes next to the ad as an open question, never inside it.
- **Two ads that contradict each other.** Both directions use the same price, offer and conditions. Only the reason to buy differs.

## Current rules

- Platform rules for credit, health, housing and jobs, among others, change often. Check the platform's current policy before publishing: [Google Ads policy](https://support.google.com/adspolicy/answer/6008942?hl=en) (read 2026-12-28).
- United States and Canada: Google ads for housing, jobs and consumer finance cannot target by gender, age, parental or marital status, or ZIP code: [Google personalised ads](https://support.google.com/adspolicy/answer/143465?hl=en) (read 2026-12-28).
- Google Ads can report a conversion up to 90 days after the click, depending on the chosen window: [Google Ads Help](https://support.google.com/google-ads/answer/6239119?hl=en) (read 2026-12-28).

In another country, look up the local rule before you advise.

## Stop

- No cost per sale with zero confirmed sales. No budget advice across different periods.
- Did the measurement change during the period? Compare with real orders first. Do not advise stopping or scaling on a number that may be broken.
- The campaign lead decides on budget, bids and stopping. Tracking and audiences need approval from the person responsible for privacy. Never change a live budget yourself.

## Deliver

1. The verdict per campaign first: raise, hold, fix or stop, with the reason in one sentence.
2. A table: source, spend, confirmed orders, cost per order, revenue per ad euro, what is left after ads.
3. The test, with its cap, end date and stop rule.
4. Ad copy ready to paste, with assumptions next to it.

> **Weak:** "Revenue per ad euro is 6, so raise the budget."
>
> **Strong:** "Shopping returns €6 per ad euro, but you keep 15% of revenue. That is €0.90 back for every euro spent. Hold the budget: break-even is €6.67."

## Final check

- [ ] Does every number show its source, what was divided by what, and its caveat?
- [ ] Did I judge on margin, and say so where margin is unknown?
- [ ] Does the test have a cap, an end date and a stop rule?
- [ ] Is every claim in the ad copy backed by something the user supplied?

## Related

- `measurement-plan` when the count itself is in doubt.
- `experiment-analysis` when a test has finished.
- `pricing-and-unit-economics` when the margin cannot carry the ads.
