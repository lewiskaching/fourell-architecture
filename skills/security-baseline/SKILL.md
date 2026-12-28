---
name: security-baseline
description: Use when a freelancer or small organisation wants to protect accounts, devices, backups or a website against hacking, phishing, loss or ransomware, asks what to fix first, or wonders what an AI agent may safely reach. Not for deciding who gets which rights (use access-management) or for trouble that is happening now (use incident-analysis).
metadata:
  summary: The few measures that stop most trouble
  discipline: IT and security
  version: 1.0.0
  review: 2027-06-28
  reviewer: Security lead
---

# Security baseline

**The decision:** which few measures prevent most of the damage here, in which order, and how do we know that they really work?

## Before you start

| You need | If it is missing |
| --- | --- |
| What would hurt most if it were gone or public | Assume email, money, customer data, and the domain or website |
| Accounts and devices, and who manages them | Start with email, bank, domain and file storage |
| Any sign that something is wrong now | If so: first `incident-analysis` |

One question at most: "What can you not do without for a week?" Give the first step anyway.

## How a senior works

Finish a step before you start the next. The [checklist](references/checklist.md) says how to prove each one.

1. **Lock the email account first.** Whoever has it can reset almost everything else. Then bank, domain, storage and every administrator account: passkey or second factor.
2. **Use a password manager,** a different password everywhere, and recovery codes on paper in a safe place.
3. **Switch on automatic updates** for devices, browser, website and plugins. Replace what no longer gets them.
4. **Make backups and restore one.** Keep a copy that someone with your login cannot delete.
5. **Prepare devices for loss:** screen lock, encryption, remote wipe, and a normal account for daily work.
6. **Agree on one money rule.** A new account number or an urgent payment is checked by calling a number you already had.
7. **Write one page for the bad day:** who to call, how to talk without email, what to disconnect.

## Judgement

- **"It is on" counts only with proof.** Log in on a new device and see whether the second factor appears. Open the restored file.
- **Passkey or security key first, then an app, then a text message.** Any of them is better than only a password.
- **A backup that was never restored is a hope.** Rule of thumb: three copies, two kinds of storage, one elsewhere. Restore a file every month and everything once a year.
- **An AI agent may believe what it reads.** Do not give one agent all three: outside messages or web pages, private data, and the right to send, pay or publish. If it must have them, a person approves every outgoing step. Own account, few rights, reading only at first.
- **Advise against buying a security product while steps 1 to 4 are open.** Those cost time, hardly any money.
- **Make reporting safe.** Someone who clicked and calls at once limits the damage. Someone who fears blame waits.

## Traps

- **Taking sync for a backup.** A deleted or encrypted file is synced as well.
- **The second factor on one phone.** Phone lost, everybody locked out. Register a second way in.
- **The one forgotten account:** an ex-colleague, an old plugin, a test site.
- **The domain in the name of the web builder.** Check who can move it.
- **A login prompt nobody asked for.** Refuse it and change the password. Someone probably has it.

## Current rules

- US standard: no forced password change on a schedule, only after a sign of misuse. [NIST](https://pages.nist.gov/800-63-4/sp800-63b.html)
- UK advice: switch on passkeys for staff email where the provider supports them. [NCSC](https://www.ncsc.gov.uk/collection/small-organisations-guide-to-cyber-security/secure-your-email)
- UK advice: hidden instructions in what an AI reads remain a risk that no product fully removes. [NCSC](https://www.ncsc.gov.uk/blog-post/prompt-injection-is-not-sql-injection)
- US advice: test partial and full restores regularly. [CISA](https://www.cisa.gov/cyber-guidance-small-businesses)
- Everywhere: Windows 10 gets no normal updates since 14 October 2025. The extension for enrolled consumer devices ends on 12 October 2027. [Microsoft](https://support.microsoft.com/en-us/windows/deployment/updates-lifecycle/windows-10-support-has-ended-on-october-14-2025)

All read 2026-12-28. This is advice, not law. In another country, look up the local rule and security centre before you advise.

## Stop

- Defence only, for the user's own accounts and devices. No testing of others, no tricks to get in. Lost access goes through the provider.
- Never ask for, show or store a password, key or recovery code. Did someone paste one? Do not repeat it, and have it replaced.
- You change no settings. The owner does, you tell where and how to check.
- Health data, card data or a critical sector: this is too little, bring in a specialist.
- Never say "you are secure". Say what has been proven and what is still open.

## Deliver

1. The one thing to do today, and why.
2. At most five measures at a time: what, which damage it prevents here, who, by when, the proof.
3. What can wait, with the reason.
4. Your assumptions about accounts and devices.

> **Weak:** "Use strong passwords, install antivirus and be alert to phishing."
>
> **Strong:** "Today: a passkey on your email, because every other password is reset there. Proof: log in on a borrowed laptop and see that the password alone is refused. This week: restore last month's price list from the backup."

## Final check

- [ ] Is email handled before everything else?
- [ ] Can the user see for each measure that it works?
- [ ] Has a backup really been restored, or is that the next step?
- [ ] Did I check what AI agents and integrations can reach?

## Related

- `access-management` for rights per person and system.
- `incident-analysis` when something is wrong now.
- `privacy-and-gdpr` when personal data is involved.
