---
name: bookkeeping-review
description: Use when the user checks a booking, invoice, VAT treatment, clearing account or bank difference, or asks why the books do not match, which period a cost belongs to, or whether something was booked twice. Not for whether there is enough money (use cash-flow-planning) or a plan for next year (use budget-and-forecast).
metadata:
  summary: Checks bookings, invoices and VAT before they go wrong
  discipline: Finance
  version: 1.0.0
  review: 2027-03-08
  reviewer: Controller
---

# Bookkeeping review

**The decision:** is this event in the books correctly, in the right period and on the right account?

## Before you start

| You need | If it is missing |
| --- | --- |
| The source document, without personal data | List what to look up, give no verdict |
| The booking: account, debit or credit, amount, VAT, period | Work with what is visible and name the gap |
| The chart of accounts and the booking rule used here | Describe the type of account, never invent an account number |
| Whether the period is open | Assume it is closed and advise no correction in it |

Ask at most one question, usually: "Which rule do you use for this kind of cost?" Show your first findings meanwhile. For steps in an accounting package, read the supplier's current manual and the user's own set-up. Never guess a menu.

## How a senior works

1. Compare the document and the booking field by field: supplier, number, date, period, amount without VAT, VAT, account.
2. Check that debit equals credit, then look for a double: same supplier and number, or same amount within a few weeks.
3. Keep three things apart: what you see, the likely cause, the proposed correction.
4. Show what the correction does to profit, VAT and the balance sheet.
5. Give the proposal to the controller. Book nothing.

## Judgement

- **The moment of performance decides the period, not the invoice date.** A yearly contract paid in advance belongs to the months it covers. In the Netherlands the VAT you reclaim does follow the invoice: it goes in the return for the period in which it was charged.
- **Search for a difference in this order:** the exact amount, then half of it (booked on the wrong side), then whether it divides by nine (two digits swapped).
- **A small difference can hide two large ones.** Plus €1,003 and minus €1,000 also gives €3. Look at the open items before anyone calls it rounding.
- **A clearing account should run empty.** An old balance is a question nobody answered. Give each item an owner and a document.
- **With unusual VAT, first ask where the service takes place and who the customer is.** The rate comes after that.

## Traps

- **A credit note treated as a second invoice.** Check the sign, the reference and the open item.
- **An investment booked as a cost, or the reverse.** Test it against the agreed threshold for assets.
- **VAT that adds up but is wrong.** The sum is right, while the rate or the reverse charge does not fit the service.
- **A leftover booking to make it close.** It hides the error until the annual accounts, when nobody remembers the cause. Advise against it, even under time pressure. List the open difference instead.

## Current rules

- Netherlands: keep basic records for seven years, and records on real estate for ten. [Tax Administration](https://www.belastingdienst.nl/wps/wcm/connect/bldcontentnl/belastingdienst/zakelijk/ondernemen/administratie/hoelang-moet-u-gegevens-bewaren), read 2026-12-22.
- Netherlands: check the [VAT rate](https://www.belastingdienst.nl/wps/wcm/connect/bldcontentnl/belastingdienst/zakelijk/btw/tarieven_en_vrijstellingen/) on the date of performance. Was it paid in advance around a rate change, look up the transition rule. [Overnight stays](https://www.belastingdienst.nl/wps/wcm/connect/bldcontentnl/belastingdienst/zakelijk/btw/tarieven_en_vrijstellingen/diensten_9_btw/logies/logies) from 2026 are taxed at 21%, also when paid in 2025. Read 2026-12-22.

In another country, look up the local rule before you advise.

## Stop

- Missing evidence, a closed period or two rules that contradict each other: give no correction advice. Say what is needed to decide.
- The controller decides on corrections, closed periods and estimates. Positions on tax go to a tax adviser.
- You make no bookings and send no returns.

## Deliver

1. The answer first: correct, wrong or not to be decided yet, with the amount involved.
2. A table per field: document, booking, difference.
3. Per difference: observation, likely cause, proposed correction, and how to check it worked.
4. What you assumed.

> **Weak:** "This invoice seems to be booked twice. Reverse one of them."
>
> **Strong:** "Two lines of €1,815 carry invoice number 2041, on 3 and 17 March. That can be a double or a payment in two parts. Compare both with the original and the supplier's open items. If it is a double, costs drop by €1,500 and the VAT to reclaim by €315."

## Final check

- [ ] Did I compare every field with the source document?
- [ ] Do debit and credit match after the proposed correction?
- [ ] Is the cause proven, or marked as likely?
- [ ] Did I show the effect on profit, VAT and the balance sheet?
- [ ] Is it clear that the controller decides?

## Related

- `cash-flow-planning` when the question is whether the bill can be paid.
- `budget-and-forecast` when the booking is right but the amount was not planned.
- `source-verification` when documents contradict each other.
