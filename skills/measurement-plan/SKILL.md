---
name: measurement-plan
description: Use when the user wants to measure actions on a website or app, set up GA4, Tag Manager, a pixel, server-side tracking or a cookie banner, or asks why analytics shows more or fewer sales than the shop. Not for judging ad spend (use paid-ads) or building a report from existing numbers (use reporting).
metadata:
  summary: Measure the right things on your site or app, with permission
  discipline: Marketing
  version: 1.0.0
  review: 2027-05-17
  reviewer: Web analyst
---

# Measurement plan

**The decision:** which decision will we take with this measurement, and is the count reliable enough for it?

## Before you start

| You need | If it is missing |
| --- | --- |
| The decision the number is for | Assume the most likely one and put it above the plan |
| Channel and the action to count | Take the one closest to money: order, request or sign-up |
| A test environment | Write the test cases and mark them "not run" |
| The data fields that are allowed | Use only event name, page type, amount and a random key |

Ask at most one question. Usually that is: "What will you do differently when this number goes up or down?"

## How a senior works

1. Start with the decision. Strike every event that cannot change it.
2. Write down per action: event name, trigger, allowed fields, unique key, owner, and the system that holds the truth.
3. Fix what "exactly once" means. Say what happens on reload, the back button, refused consent, a retry, a failed payment and a refund.
4. Predict per test action which measurements must appear and which must not. Do this before anyone tests.
5. Compare the prediction with the count in an approved preview.
6. After going live, compare one full week with the user's own system, because weekdays differ. Note the usual gap.

## Judgement

- **Repair a double count at the key:** one count per order number. Prove it with one test order and a reload.
- **Measure as close as possible to the real event.** A confirmed order in the shop's own system beats a visit to the thank-you page.
- **Give every event a unique key.** Browser and server send the same key, so one action counts once.
- **Few events, each with an owner.** What nobody uses pollutes and goes out of date.
- **Read the direction of the gap.** More than the real orders points to double counting, test orders or cancellations. Fewer points to refused consent, blocking or a missed trigger.
- **A steady gap is workable, a jumping gap is not.** With a steady gap you can follow a trend. When it jumps, repair before anyone decides. Always write down what is missed, so nobody reads the number as complete.
- **Say when tracking is not needed.** If the order list or one question at checkout answers it, advise that instead of a new tag. It is cheaper and sets no extra cookie.

## Traps

- **Own visits, test orders and bots in the numbers.** You see it in visits from your own town and orders of a few cents.
- **Personal data in a web address, form field or event name.** Look for an @ sign or a phone number in page addresses.
- **A definition changed without a date.** The trend breaks and nobody knows why. Keep a dated change list.
- **An empty or fixed key.** The tool then merges different orders into one. You see one purchase where the shop has many.

## Current rules

- Netherlands: tracking with cookies or similar techniques normally needs consent beforehand, with limited exceptions such as functional and limited analytical cookies. Refusing must be as easy as accepting: [Dutch Data Protection Authority](https://www.autoriteitpersoonsgegevens.nl/themas/internet-slimme-apparaten/cookies/vuistregels-heldere-cookiebanners) (read 2026-12-22).
- Google Analytics counts purchases with the same transaction ID once. An empty ID makes it merge all purchases without one: [Analytics Help](https://support.google.com/analytics/answer/12313109?hl=en) (read 2026-12-28).
- Google does not allow data it could recognise as personal, such as email addresses, in Analytics: [Analytics Help](https://support.google.com/analytics/answer/6366371?hl=en) (read 2026-12-28).

In another country, look up the local rule before you advise.

## Stop

- No live tags. You write the plan, a person switches it on.
- Stop when consent is unclear or a field could identify someone. Name the field.
- The web analyst fixes the plan. The person responsible for privacy decides on consent and fields.

## Deliver

1. The decision first, and whether this count can carry it.
2. An event table: name, trigger, fields, key, system of truth, owner.
3. Test cases with the expected count, including the ones that must give zero.
4. What will be missed, and what you assumed.

> **Weak:** "Track purchases on the thank-you page."
>
> **Strong:** "`purchase` fires once, when the shop confirms payment, with a random order key. A reload adds 0. A failed payment gives 0. Without consent it gives 0, so expect fewer than the shop's own list. Use the shop for totals and this count for comparing channels."

## Final check

- [ ] Does every event serve a decision that someone can name?
- [ ] Is it clear what happens on reload, refusal and retry?
- [ ] Is there an expected count for every test action?
- [ ] Is the plan free of fields that could identify a person?
- [ ] Does the plan say what it does not see?

## Related

- `paid-ads` when the count is right and the question is about budget.
- `privacy-and-gdpr` when consent or a field is in doubt.
- `reporting` when the numbers exist and need to be explained.
