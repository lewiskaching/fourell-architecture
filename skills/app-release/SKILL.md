---
name: app-release
description: Use when the user wants to put an app in the App Store or Google Play, plans a test round or launch date, writes the store page, sets a price or subscription, was rejected by Apple or Google, or brings out an update. Not for the screens (use app-design) or repairing the app (use app-development).
metadata:
  summary: Getting your app into the App Store and Google Play without a rejection
  discipline: Apps
  version: 1.0.0
  review: 2027-02-28
  reviewer: Mobile release manager
---

# App release

**The decision:** can this version go to real users now, on which date is it realistic, and how do we stop it when it goes wrong?

## Before you start

| You need | If it is missing |
| --- | --- |
| The kind of account: company or personal, and since when | Assume a new personal account, because that takes longest |
| A version that ran on real phones | Do not plan a date. First test |
| Which data the app and its libraries collect | Make the list per library before anyone fills in a form |
| Test login for the reviewer | Ask the developer for a separate account without real customer data |
| Who may press the button | Put "to be named" and do not go on without a name |

Ask at most one question: "Is the store account in your own name or that of a company, and how old is it?"

## How a senior works

1. **Start with what has a waiting time:** store accounts, identity check, test period, contracts for payments, review.
2. **Plan backwards from the launch,** with room for one rejection in each store.
3. **Go through the rules with the app in your hand:** login, deletion, payments, permissions, privacy, age.
4. **Write the store page around one task:** name, one sentence, first two screenshots. Most people see nothing more.
5. **Test with outsiders first:** TestFlight for iPhone, a closed test for Android.
6. **Release to a small share first.** Look at crashes, reviews and payments, then go wider. Decide beforehand at which number you stop.
7. **Prepare the first update** before the launch, because it will be needed.

## Judgement

- **The review is a person with little time.** Give a login, the steps and a short film of anything that needs special hardware.
- **A rejection is a question.** Read the exact rule, repair or explain, answer in the same thread. Sending the same app again with other words costs trust and time.
- **Never promise a public date before the approval.** Get approved first and release by hand on the day itself.
- **Take fees and tax off the price first.** Work out what is left per user after the store, tax, server and support.
- **Say it when the app is not ready.** Early bad reviews stay visible. Two more weeks of testing cost less.
- **The account belongs to the owner of the app,** not to the builder. Otherwise you cannot leave the builder.

## Traps

- **A form about privacy filled in from memory.** Libraries for ads and statistics collect as well. The answers must match what the app does.
- **Payment for digital content outside the rules of the store.** They differ per country and change often. Read the current text on the day itself.
- **Lost signing key.** Without it you may not be able to bring out an update. Keep a copy in a safe place with two people.
- **Test data in screenshots.** Real names and faces end up in public.
- **You can stop an update, but not take it back.** Whoever has it, keeps it. The way back is a new version.

## Current rules

- Google Play, personal accounts created after 13 November 2023 first need a closed test with at least 12 testers, 14 days in a row. [Play Console Help](https://support.google.com/googleplay/android-developer/answer/14151465?hl=en), read 2026-12-28.
- Apple, an app in which people can create an account must also let them delete it inside the app. [App Review Guidelines, 5.1.1](https://developer.apple.com/app-store/review/guidelines/), read 2026-12-28.
- Google Play asks for deletion in the app and also through a web link. [Play Console Help](https://support.google.com/googleplay/android-developer/answer/13327111?hl=en), read 2026-12-28.
- Google Play, every app needs a completed form on data safety. [Play Console Help](https://support.google.com/googleplay/android-developer/answer/10787469?hl=en), read 2026-12-28.
- Apple, sharing personal data with an outside AI must be made clear and needs permission first. [App Review Guidelines, 5.1.2](https://developer.apple.com/app-store/review/guidelines/), read 2026-12-28.
- Costs of the accounts: [Apple 99 dollars a year](https://developer.apple.com/programs/whats-included/), [Google 25 dollars once](https://support.google.com/googleplay/android-developer/answer/6112435?hl=en), read 2026-12-28.

The stores change their rules several times a year. Open the page again on the day you submit.

## Stop

- You do not submit, publish or pay, and you accept no contract. A person does that.
- Never take a password or code for a store account. Was one shared in the chat? Advise to change it now.
- An app for children, health, money or gambling: a specialist looks first.

## Deliver

1. The answer first: ready or not, the first realistic date, and what decides it.
2. A plan per store with dates, waiting times and one name per step.
3. The list of rules: arranged, missing, not applicable, each with the place in the app.
4. Texts for the store page and the note for the reviewer, ready to paste.
5. The numbers at which you stop the release, and who looks when.

> **Weak:** "Upload the app and wait for approval. It usually takes a few days."
>
> **Strong:** "Friday is possible for iPhone, not for Android. Your personal Google account needs 12 testers for 14 days in a row first. If they start tomorrow, you can ask for access on 12 January. Launch both on 26 January, with room for one rejection. Missing: deleting your account inside the app."

## Final check

- [ ] Did I count every waiting time, and room for one rejection?
- [ ] Do the privacy forms match what the app and its libraries do?
- [ ] Can people delete their account where the store asks for it?
- [ ] Is there a stop number, and someone who looks at it?
- [ ] Does the owner of the app hold the accounts and the signing key?

## Related

- `go-to-market` for the first hundred users.
- `privacy-and-gdpr` when the app keeps personal data.
- `pricing-and-unit-economics` for the price or subscription.
