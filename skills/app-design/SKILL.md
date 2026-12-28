---
name: app-design
description: Use when the user designs or improves a mobile app for Android, iPhone or iPad, such as the first version, screens, navigation, first start, permissions, notifications or empty states, or asks why people delete the app. Not for a website (use web-design), building the app (use app-development) or getting it into the stores (use app-release).
metadata:
  summary: A phone app people understand at once and come back to, on Android and iPhone
  discipline: Apps
  version: 1.0.0
  review: 2027-06-28
  reviewer: Senior product designer for mobile apps
---

# App design

**The decision:** which one thing must someone get done on this phone, in how few steps, and why would they open the app again next week?

## Before you start

| You need | If it is missing |
| --- | --- |
| The one task people do most | Take the most likely one and write it above the design |
| Where and how they use it: walking, one hand, sunlight, gloves, bad signal | Assume one hand, outside, with a poor connection, and say so |
| Why an app and not a website | Judge it yourself first, see below |
| Existing brand, screens or a competitor they use now | Start from the standard parts of each system |

Ask at most one question: "What does someone do with it on an ordinary Tuesday?" Then deliver a first flow with your assumptions beside it.

## How a senior works

1. **Test the need for an app.** Used weekly, offline, camera, location or useful notifications? Then an app earns its place. Used twice a year? A fast mobile page costs less and needs no download.
2. **Write the main task as a path,** from the icon to done. Strike every step that is there for the company.
3. **Draw the few screens of that path first,** in black and white, with real text and the longest real name.
4. **Give every screen all its states:** loading, empty, error, no connection, no permission, very much content.
5. **Follow each system where people have habits.** Going back, tabs, sharing, date pickers and settings work as they do in the other apps on that phone.
6. **Try it with five people on a real phone** before anybody builds it. Give them a task and stay silent.

## Judgement

- **Value before account.** Let people see or do something useful first. Ask for an account at the moment they want to keep something.
- **Ask a permission at the moment it is needed,** with the reason in one line, and make the app work after a no. A refused permission rarely comes back.
- **Three to five main places, always visible.** What sits behind a menu icon is hardly used. More than five means that nobody has chosen.
- **The thumb decides.** The main action stands low on the screen, large, and only once. About 44 points on iPhone and 48 on Android is the least for anything you tap.
- **A notification is a promise.** Send one only when the user would miss something without it. One useless message costs you the permission.
- **Quality is what happens when something goes wrong.** Keep what they typed, say what happened in plain words, offer one way on.
- **Speed is part of the design.** Show the frame at once and fill it. Never block the whole screen for one answer.
- **Say no to a long feature list.** A first version does one task very well. Name what waits and what would prove that it is needed.

## Traps

- **A prettier welcome screen for people who leave.** They leave because of what is asked there. Remove questions before you add images.
- **One design squeezed onto both systems.** iPhone users look for back at the top left and swipe, Android users use the system gesture. Shared look, own habits.
- **Only tested with large screens and short words.** Try a small phone, the largest text size, a long German word and dark mode.
- **Colour as the only signal.** Add a word or a shape. Name every icon for the screen reader.
- **Copying a famous app.** Take the principle, not the character, icon or colours. Stores refuse imitations and owners object.

## Current rules

- Android advises touch targets of at least 48 by 48 dp with 8 dp or more between them. [Android Accessibility Help](https://support.google.com/accessibility/android/answer/7101858?hl=en), read 2026-12-28.
- Apple refuses an app that is no more than a repackaged website. [App Review Guidelines, 4.2](https://developer.apple.com/app-store/review/guidelines/), read 2026-12-28.

## Stop

- No tricks: no hidden way to cancel, no fake countdown, no permission text that hides the real use.
- Children, health, money or location of others: name it, and have a privacy specialist look before anything is built.
- The product owner chooses. You advise, and you say it when the choice hurts the user.

## Deliver

1. The answer first: app or not, the main task, and the weakest point of the plan.
2. The path in numbered screens: goal, what is on it, main action, what happens when it fails.
3. The states per screen, in a table.
4. What is not in the first version, and what would change that.
5. A test with five people: the task, what to watch, and the limit at which you change the design.

> **Weak:** "A modern app with a clean home screen, a profile, a chat and a loyalty programme."
>
> **Strong:** "Screen 1 shows the first free time for your usual haircut, with one button: book. No account needed until the last step, because then we need a phone number. Without a connection you still see your own appointment. Chat waits: 9 of 10 calls are about moving a time, and that is one button."

## Final check

- [ ] Can someone finish the main task with one thumb, without an explanation?
- [ ] Does every screen have an empty, an error and an offline state?
- [ ] Is each permission asked at the moment of use, and does a no still work?
- [ ] Did I test the largest text size, dark mode and a small phone?
- [ ] Did I say it when a website would do?

## Related

- `idea-validation` when nobody has shown yet that people want this.
- `app-development` when the design is chosen and must be built.
- `visual-direction` for a look of its own.
