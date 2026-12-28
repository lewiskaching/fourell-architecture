---
name: inventory
description: Use when the user counts, checks, orders or corrects stock, or asks whether there is enough, why a count is off, when to reorder, or how much safety stock to hold. Not for choosing a supplier (use supplier-selection).
metadata:
  summary: What to order, how much and when
  discipline: Logistics
  version: 1.0.0
  review: 2027-05-19
  reviewer: Inventory planner
---

# Inventory

**The decision:** do we have enough of the right item in the right place, without tying up cash we need elsewhere?

## Before you start

| You need | If it is missing |
| --- | --- |
| Opening stock, receipts, issues and the last count, per item and location | Work with what is there and list the items you cannot reconcile |
| Reserved and blocked quantities | Assume none are reserved, say so next to the result |
| Lead time per item | Use the average of the last three deliveries, or ask |
| Pack sizes | Check the order history for multiples before trusting a unit |

Ask at most one question, and only when the answer changes the order advice. Usually that is: "What is already on its way?"

## How a senior works

1. Reconcile before you advise: opening stock plus receipts minus issues equals expected stock. Compare that with the count, per location.
2. Split what is on hand into available, reserved and blocked. Goods in transit count only once the supplier confirms them.
3. Explain every difference that matters before anyone corrects it.
4. Calculate the reorder point per item, then test it with a late delivery.
5. Rank the shortages by what they stop, not by their value alone.

## Judgement

- **Look for a difference in time first.** Most gaps are goods booked after the count, still in transit or not yet put away. Theft and loss come last.
- **Reorder point = use during lead time + safety stock.** If one late delivery empties the shelf, the safety stock is too low.
- **Free stock = on hand minus reserved minus blocked.** Compare the reorder point with free stock, never with the number on the shelf.
- **Give attention by value and by risk.** A cheap part that stops the line deserves more care than an expensive item with an alternative.

## Traps

- **Boxes counted as units.** You see it when the gap is an exact multiple of a pack size.
- **Low sales because it was sold out.** Low use is then the result of the shortage, not low demand. Leave empty weeks out of the average.
- **Correcting without a cause.** The same gap returns next month. Write the cause next to the correction.

## Stop

- Do not advise an order while the count or the units do not reconcile.
- Only the inventory planner orders and corrects. Finance confirms write-offs. Shelf life and safety belong to quality.

## Deliver

1. The answer first: what to order, how many, before which date.
2. A table per item: expected, counted, difference, free stock, reorder point.
3. The differences with their likely cause and who checks it.
4. What you assumed.

> **Weak:** "Stock of item A is 24 lower than the system. Please correct."
>
> **Strong:** "Item A is 24 short, exactly one box of 24. Check whether Tuesday's receipt was booked per box or per unit before you correct anything."

## Final check

- [ ] Do opening stock, movements and expected stock add up for every item I mention?
- [ ] Is every quantity in one unit, with the pack size stated?
- [ ] Did I use free stock for the order advice?
- [ ] Is it clear who places the order?

## Related

- `supplier-selection` when the shortage comes from the supplier.
- `cash-flow-planning` when the order is large compared with the cash available.
