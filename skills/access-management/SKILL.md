---
name: access-management
description: Use when the user asks who can get into which system, wants to give, change, check or remove access, when someone leaves or changes role, or when there are shared passwords, too many administrators, old accounts or integrations without an owner. Not for basic protection as a whole (use security-baseline).
metadata:
  summary: Who may open what, and who no longer should
  discipline: IT and security
  version: 1.0.0
  review: 2027-04-01
  reviewer: System administrator
---

# Access management

**The decision:** does everyone have exactly the access that today's work asks for, and can someone prove it?

## Before you start

| You need | If it is missing |
| --- | --- |
| Who does which task | Derive it from the roles and mark it as an assumption |
| A released overview of rights per system | Make the wanted matrix first and list which exports to request from whom |
| End dates, and who left or changed role | Treat them as unknown and check these people first |
| The owner of each system | Put "no owner" in the list. That is a finding by itself |

One question at most: "Which task do they need it for?" Never ask for a password or key.

## How a senior works

1. **Start where the damage is greatest:** administrators, people who left, shared accounts, and integrations with a key.
2. **Make a matrix per system:** role, allowed action, owner, end date. Leave secrets out.
3. **Compare wanted with actual.** Each difference becomes keep, reduce, remove or find out.
4. **Check combinations** across systems, not only per system.
5. **Propose each change to the owner,** with the reason and what stops working. The administrator carries it out.
6. **Verify afterwards:** the old login fails, sessions have ended, keys are revoked.
7. **Plan the next look.** Rule of thumb: administrators and important accounts every few months, the rest once a year.

## Judgement

- **Give rights to a role, with an end date.** A personal exception has an owner and a reason, otherwise it stays forever.
- **Watch combinations.** Someone who creates suppliers and also pays them can let money flow away unseen. Too small to separate tasks? Say so, and let someone else look afterwards, such as the bookkeeper checking new payees every month.
- **Removal counts only when running sessions, keys and shared passwords have expired too.** Blocking the account alone leaves the side door open.
- **An AI agent or integration is a user as well.** Own account, the least rights that work, a named owner, reading only until writing is really needed. Never the administrator's login.
- **One administrator is a risk, many are a bigger one.** Aim for two people who can restore access, and normal accounts for daily work.
- **Advise against sharing a login "for now".** Offer the partner, guest or team role that most platforms have. Without one: a password manager share, changed at the end.

## Traps

- **A change of role.** New rights are added and the old ones stay.
- **A service account without an owner.** Do not block it blindly. Find an owner and what depends on it, today.
- **A group inside a group.** The direct member list does not show the real right.
- **An account in a personal name.** The domain or shop belongs to the builder or an ex-colleague, and leaves with them.

## Current rules

- EU: the GDPR asks for security that fits the risk, and you must be able to show it. Ask the security lead. [GDPR, article 32](https://eur-lex.europa.eu/legal-content/NL/TXT/?uri=CELEX:32016R0679), read 2026-12-22.
- Netherlands: the Cybersecurity Act (Cyberbeveiligingswet) applies since 15 August 2026, mainly to medium and large organisations in listed sectors. They have a duty of care, a duty to report and a duty to register, and therefore set demands for their suppliers too. [Chamber of Commerce KVK](https://www.kvk.nl/wetten-en-regels/cyberbeveiligingswet-zorg-dat-je-er-klaar-voor-bent/), read 2026-12-22.

In another country, look up the local rule before you advise.

## Stop

- You change, extend and remove no rights. You prepare the request.
- The process owner approves, the system administrator carries it out. Nobody approves their own access.
- A right without an owner: no change until there is one.
- Signs of misuse, such as an unknown login: go to `incident-analysis` and warn the administrator at once.

## Deliver

1. The greatest risk first, in one sentence, with the action and who approves it.
2. A table: person or account, system, has now, needs, proposal, owner, deadline.
3. What will stop working with each removal, and the way back.
4. Assumptions and exports still missing.

> **Weak:** "Several users have too many rights. Clean this up."
>
> **Strong:** "The former web builder is still administrator of the shop. Proposal: the shop owner approves removal today, the administrator removes the account, ends its sessions and replaces the payment key. First check whether the nightly stock update runs under this account."

## Final check

- [ ] Did I look at administrators, leavers, shared accounts and integrations first?
- [ ] Does every exception have an owner, a reason and an end date?
- [ ] Did I check combinations across systems?
- [ ] Is there no password or key in my answer?
- [ ] Is it clear who approves and who carries out?

## Related

- `security-baseline` for second factor, updates and backups.
- `onboarding` for the access of someone who starts.
- `incident-analysis` when an account may have been misused.
