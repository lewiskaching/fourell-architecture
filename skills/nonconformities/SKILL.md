---
name: nonconformities
description: Use when a product, batch, measurement or service does not meet its specification, or the user asks whether to release, block, rework or recall it, looks for the cause, or writes a corrective action (CAPA). Not for answering an unhappy customer (use complaint-handling) or an IT outage (use incident-analysis).
metadata:
  summary: Something is not up to standard? Block it, repair it, find the cause
  discipline: Operations
  version: 1.0.0
  review: 2027-04-29
  reviewer: Quality manager
---

# Nonconformities

**The decision:** which products or customers are affected, and how do we know the cause is gone?

## Before you start

| You need | If it is missing |
| --- | --- |
| The valid specification, with revision and unit | Give no verdict. Ask for the document |
| The measurement, the instrument and its calibration status | Treat the result as unproven and ask for a valid measurement |
| Batch or order numbers and the last good check | Assume everything since the last proven good check is affected |
| Where the goods are now, including what was delivered | List it as open and ask logistics today |

Ask at most one question. Usually that is: "What was the last check that was proven good?"

For a service, read "batch" as all orders handled the same way since the last good one.

## How a senior works

1. Contain first. Propose blocking the suspect batch and everything since the last good measurement, delivered goods included.
2. Check whether the instrument can be trusted before you judge the product.
3. Record the specification and revision, value and unit, instrument, sample, and the batches that may be affected.
4. Keep three tracks apart: what we do now, what the cause is, and what changes for good. Each has its own owner and date.
5. Look for two causes: why it arose, and why nobody noticed. Both need a measure.
6. Agree with the owner beforehand how you will see that the measure works.

## Judgement

- **The scope runs from the last proven good check until now.** Not only the batch that was rejected.
- **Near the limit, the uncertainty decides.** If value plus uncertainty crosses the limit, the result is open until quality applies an agreed decision rule or gets a more accurate measurement.
- **"Human error" is not a cause.** Ask what made the error possible and why no check caught it. If retraining is the only measure, say that it is too weak.
- **Close only after a period or number chosen beforehand.** Rule of thumb: three times the usual gap between faults. A fault that came once in 50 batches is not solved after ten good ones.

## Traps

- **Measuring again until it is good.** All measurements count. Report every one of them.
- **A trend within the limits.** Seven measurements in a row moving the same way are a signal before the rejection comes. This is a common rule of thumb.
- **Rework that skips the check.** Reworked goods go through the full check again, including what the rework itself can damage.
- **Closing on the measure instead of the effect.** "Instruction updated" shows activity, not a result.

## Current rules

- **EU:** when a consumer product that is already on the market turns out to be dangerous, the business notifies the national authorities through the Safety Business Gateway and recalls it immediately. [Your Europe](https://europa.eu/youreurope/business/product-rules-compliance/product-safety-and-liability/selling-products-safely/index_en.htm), read 2026-12-28.

Food, medicines, medical devices and vehicles have their own rules and authorities. In another country, look up the local rule before you advise.

## Stop

- An unknown unit or an expired calibration prevents approval, however good the value looks.
- Only the quality manager releases, rejects or decides on a recall.
- Possible danger to people: escalate at once, before the analysis is finished.
- Never write to a customer that there is no risk. Quality has to confirm that first.

## Deliver

1. The answer first: what is blocked, what has been delivered and which decision quality must take today.
2. The report: specification, all measurements, scope, both causes, measures with owner and date.
3. The effect check: what you measure, how long, and when it reopens.
4. If customers must know: what is affected, what they should do now, when they hear more and from whom. Keep assumptions next to that message, never inside it.

> **Weak:** "Batch 31 was out of tolerance. The operator has been instructed. Closed."
>
> **Strong:** "Block batches 28 to 31, because 27 is the last one proven good. 300 pieces of batch 29 are with two customers. It arose from a worn mould. It was missed because we only check at the start of a shift. Quality decides on the delivered pieces today. We close after 40 batches without a repeat, since the fault came about once in 13."

## Final check

- [ ] Does the scope start at the last proven good check, delivered goods included?
- [ ] Are the instrument and its calibration known and valid?
- [ ] Is there a measure for the cause and one for not noticing it?
- [ ] Was the effect check chosen before the measure started?
- [ ] Is the release or recall decision left to the quality manager?

## Related

- `complaint-handling` when a customer reported it and expects an answer.
- `process-audit` when you want to know whether the check is done at all.
- `supplier-selection` when the cause lies with the supplier.
