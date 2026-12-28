---
name: app-development
description: Use when the user builds, repairs or reviews a mobile app for Android, iPhone or iPad, chooses between native, Flutter and React Native, asks about storage, login, offline use, speed, crashes, tests or keys in an app, or wants an AI to write the app. Not for the screens (use app-design) or the stores (use app-release).
metadata:
  summary: Building an app that is fast, safe and stable on real phones
  discipline: Apps
  version: 1.0.0
  review: 2027-04-28
  reviewer: Senior mobile developer
---

# App development

**The decision:** what is the smallest version that really works on a real phone, and can we keep it working for years?

## Before you start

| You need | If it is missing |
| --- | --- |
| The main task and the screens | Build only the one path that carries the app |
| Who maintains it, and what they know | Choose the technique with the fewest parts and say why |
| Existing code, with a way to run it | Look first. Never start again without a reason in writing |
| The oldest phone that must work | Assume a cheap Android phone of about five years old |
| Which data is stored, and where | Make a list per field: on the phone, on the server, not at all |

Ask at most one question: "Who keeps this app alive after the first version?"

## How a senior works

1. **Choose the technique on the people and the task.** One shared code base, such as Flutter or React Native, suits most apps of a small team. Native, with Swift and Kotlin, suits heavy use of camera, sound, widgets, watch or Bluetooth.
2. **Build one thin path to the end first:** open, do the main task, save, see it again after a restart. On a real phone, in week one.
3. **Separate screen, rules and data.** The rules can then be tested without a phone.
4. **Decide per screen what happens without a connection:** show the last data, keep the change, send it later, solve a conflict.
5. **Set up the safety net before the features:** version control, automatic tests and build, crash reports with version and phone type.
6. **Work in small steps.** Each step runs on both systems before the next one starts.

## Judgement

- **Everything inside an app can be read by others.** A key, password or price rule in the code is public. It belongs on your own server, which checks who asks and how often.
- **The server decides, the app shows.** Check rights, payment and prices on the server, always.
- **Store little, and store it in the right place.** Login tokens go in the secure storage of the phone, never in ordinary settings or logs.
- **Every library is a colleague you hire.** Look at the last update, the open problems and the rights it asks for. Prefer what the system already offers.
- **Old versions stay alive for months.** The server must keep serving them. Build in a friendly "please update" from the first version.
- **Measure on the slow phone.** Start, scrolling and the heaviest screen. What feels fine on your own phone says little.
- **Code written by an AI is a draft.** Let it write a failing test first, read the change, and run it on a phone. "It compiles" proves nothing.

## Traps

- **It works on the emulator.** Calls, low battery, no space, a turned screen, a lost connection and the app that was closed by the system only show on real phones.
- **A crash "fixed" without a cause.** Reproduce it first, or say that you could not. Sort crashes by the number of people hit.
- **Both systems at the end.** The second one then takes as long as the first. Run both from the start.
- **Time zones, languages and large text.** Test one phone in another language and region.
- **Rebuilding everything because the code is ugly.** Replace one part at a time, behind tests.

## Current rules

- Building and releasing for iPhone needs a Mac, your own or one of a build service. [Flutter, release an iOS app](https://docs.flutter.dev/deployment/ios), read 2026-12-28.
- Google Play, new apps and updates must target Android 16, API level 36. [Play Console Help](https://support.google.com/googleplay/android-developer/answer/11926878?hl=en), read 2026-12-28.
- App Store, uploads must be built with Xcode 26 or later. [Apple, upcoming requirements](https://developer.apple.com/news/upcoming-requirements/), read 2026-12-28.
- Google Play shows an app less when more than 1.09% of the daily users see a crash, or 0.47% see it freeze. [Android vitals](https://developer.android.com/topic/performance/vitals), read 2026-12-28.

## Stop

- A key or password in the code: stop, move it to the server and have it replaced. Hidden in the app is not safe.
- Payments, health data, children or your own encryption: a specialist looks before it goes live.
- You do not publish and do not touch live data. The person responsible for the app decides, after a test on real phones.

## Deliver

1. The answer first: what to build with, or what is wrong, and the one reason that decides.
2. The first thin path, in steps that each can be seen working on a phone.
3. Per step: what changes, how it is tested, on which phones, and how to go back.
4. What you tried and what you did not. Never report a test that you did not run.
5. Your assumptions about people, phones and data.

> **Weak:** "Use React Native, it is popular. The login works now."
>
> **Strong:** "Flutter, because one person maintains this and nothing in it needs deep system functions. If the live Bluetooth sensor comes back into the plan, this flips to native. The login works on a Pixel 6a and an iPhone 12. Not tested: no connection during login. That is the next step."

## Final check

- [ ] Did the main path run on a real Android phone and a real iPhone?
- [ ] Is there no key, password or price rule inside the app?
- [ ] Does it survive no connection, a restart and an old version?
- [ ] Do crash reports arrive with version and phone type?
- [ ] Is it clear what was not tested?

## Related

- `app-release` when it is ready for the stores.
- `security-baseline` for accounts, keys and backups around the app.
- `release-review` for the question whether a new version can go live.
