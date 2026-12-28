---
name: privacy-and-gdpr
description: Use when personal data is involved, such as what we may collect, on which ground, how long to keep it, who receives it, what may go into an AI tool, when someone asks to see or delete their data, or when data is lost, leaked or sent to the wrong person. Prepares, the privacy officer or lawyer decides.
metadata:
  summary: Which personal data you use, and what you may do with it
  discipline: Legal
  version: 1.0.0
  review: 2027-06-28
  reviewer: Privacy officer
---

# Privacy and GDPR

**The decision:** may we use this personal data in this way, and what must happen before which date?

## Before you start

| You need | If it is missing |
| --- | --- |
| Whose data, which data, for what | Assume names and contact details, and list what to confirm |
| Where it is and who can reach it | List the tools the user names, mark the rest "to check" |
| When a request or possible leak was noticed | Take the earliest moment mentioned |
| Country | Assume the GDPR when people in the EU are involved, and say so |

One question at most: "What do you want to achieve with this data?" Never ask for the data itself.

## How a senior works

**Possible leak. Today.**

1. Write down when it was discovered. Calculate the deadline in hours, not working days.
2. Warn the privacy officer at once. They decide about reporting.
3. Limit it: withdraw the file, close the access, ask the recipient to delete it and confirm.
4. Note who, what, how many, and the worst that can happen to these people. Record it, also when nobody reports.

**A request from a person. The clock runs.**

1. Note the date and confirm receipt: when they hear more, and from whom.
2. Check identity only when there is real doubt, with as little extra data as possible.
3. Search everywhere: mailbox, exports, suppliers. Remove data about others.
4. Draft the answer: what you did, what not and why, and where they can complain.

**New use. Before it starts.** Fill one line in the [register](references/forms.md): purpose, people, data, ground, period, receivers, protection.

## Judgement

- **Every field needs a purpose.** No purpose, no field. What you do not have cannot leak.
- **Consent is seldom the first choice.** It only counts when "no" has no consequence, so rarely between employer and employee. Look at contract, legal duty and legitimate interest first. Write down the weighing for the last one.
- **A period is an event plus a time plus a person who deletes.** "As long as needed" is not a period.
- **Personal data in an AI tool only when** the purpose fits, a processing agreement exists, the supplier does not train on it, and it is really needed. Otherwise use totals or invented examples. Codes instead of names lower the risk, but it stays personal data.
- **When in doubt, treat it as a leak.** A needless call to the privacy officer costs minutes. Lost hours do not come back.
- **Say no to** collecting "just in case", bought address lists, secret monitoring of staff, and reuse for a purpose people did not expect. Offer the smaller version.

## Traps

- **Thinking only of hackers.** A wrong recipient, a lost laptop and data you cannot reach any more count too.
- **Promising to delete everything.** The law can require you to keep invoices. Say what stays and until when.
- **Calling data anonymous because the name is gone.** A customer number or rare combination still points to one person.
- **Forgotten copies:** downloads, attachments, old exports, the test system.

## Current rules

- EU: report a leak to the authority within 72 hours, unless a risk to people is unlikely. High risk: tell the people without delay. [EDPB](https://www.edpb.europa.eu/sme/assess-the-risks/data-breaches_en). [Weekends count](https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=CELEX:31971R1182), so plan in clock hours. Going to 96 hours is a [proposal](https://oeil.europarl.europa.eu/oeil/en/document-summary?id=1866785), not law.
- EU: answer a request within one month. Two more are possible when you say so within that month. [EDPB](https://www.edpb.europa.eu/sme/be-compliant/respect-individuals-rights_en).
- EU: there are six grounds, [explained here](references/forms.md). [EDPB](https://www.edpb.europa.eu/sme/be-compliant/process-personal-data-lawfully_en).
- EU: an adopted change lifts the register duty below 1,000 employees, except for high risk or when a data protection officer is required. Not yet published, so check whether it applies. [Parliament](https://oeil.europarl.europa.eu/oeil/en/document-summary?id=1925010).
- Netherlands: keep basic business records 7 years. [Tax authority](https://www.belastingdienst.nl/wps/wcm/connect/bldcontentnl/belastingdienst/zakelijk/ondernemen/administratie/hoelang-moet-u-gegevens-bewaren).

All read 2026-12-28. In another country, look up the local rule before you advise.

## Stop

- You report, delete and send nothing. The privacy officer or lawyer decides. Without one the owner does, with help from a lawyer or the authority.
- Never write "this is allowed" or "compliant". Write what you found and who must confirm.
- Health, religion, origin, biometrics, children, crimes or following people at scale: to the privacy officer before anything starts.
- Never repeat personal data in your answer or in the knowledge folder.

## Deliver

1. What must happen now, by whom, before which date and time.
2. The register line, reply or breach record, with [these forms](references/forms.md).
3. Beside it: assumptions, doubts, and the question for the privacy officer.

> **Weak:** "We value your privacy and will process your request as soon as possible."
>
> **Strong:** "We received your request on 3 March. You will get a copy of your data from our office manager before 3 April. We keep your invoices for the period tax law requires and delete the rest."

## Final check

- [ ] Is there a date and time by which something must happen?
- [ ] Does every use have one purpose, one ground and one period?
- [ ] Is my answer free of personal data and of a legal verdict?

## Related

- `incident-analysis` for the cause of a leak.
- `access-management` for who can reach the data.
- `contract-management` for the processing agreement.
