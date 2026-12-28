---
name: product-research
description: Use when the user asks whether people need a product or feature, plans interviews, a survey, a prototype or a user test, or draws conclusions from quotes and feedback. Questions like "should we build this?" or "what do these interviews tell us?". Not for testing a whole business idea (use idea-validation) or reading an A/B test (use experiment-analysis).
metadata:
  summary: Finding out what users need before you build it
  discipline: Product
  version: 1.0.0
  review: 2027-05-27
  reviewer: Research lead
---

# Product research

**The decision:** which assumption makes or breaks this idea, and what is the cheapest honest test of it?

## Before you start

| You need | If it is missing |
| --- | --- |
| The choice this research must settle | Assume "build, change or drop" and say so |
| The raw observations: who, how many, how they were found | Call every pattern a hypothesis and mark the origin as unknown |
| The group that has the problem | Write a draft group and put it on the list of assumptions |
| Consent for recordings and personal data | Work without names and recordings until someone confirms it |

Ask at most one question: "What will you do differently if the answer is no?" If nothing changes, advise against the research.

## How a senior works

1. Find the assumption that kills the idea if it is wrong. Usually that is "people have this problem often enough to act", not "we can build it".
2. Put the notes in three columns: what people did, what they said, what we think it means.
3. Group per type of user. Count people, not quotes. One talkative person is one person.
4. List who is missing: people with the problem who are not customers, and people who left.
5. Choose the smallest test that can fail. Write the threshold and the stop result before it starts.
6. Give your own advice, also when it is "do not build this yet".

## Judgement

- **Ask about the last time.** "What did you do the last time this happened?" tells you more than "would you use this?", because people predict their own behaviour badly.
- **Write down the result that makes you stop.** Without it every test confirms the idea.
- **Behaviour with a price weighs more than enthusiasm.** From strong to weak: paid, handed over real data or time, signed up with a date, said it was a good idea.
- **Small numbers find problems, they do not measure them.** Rule of thumb: five to eight conversations per type of user show the main themes. Never turn them into a percentage of the market.
- **Say no to building on opinions.** When the only proof is what people say and the build takes weeks, advise a test of days first.

## Traps

- **A question that asks for politeness.** "How useful would it be if..." always gets a yes. Rewrite it as a question about something that already happened.
- **The loudest request.** Check how many people it touches and how often. One large customer can fill the whole list.
- **A solution written down as a need.** Someone who asks for an export may not trust the report. Ask what they do with it afterwards.
- **Changing the threshold afterwards.** You see it when "7 of 10" becomes "5 is also quite good". Then the test has failed.

## Stop

- No conclusion about a whole market from a sample you chose yourself.
- Stop interviewing when three conversations in a row add nothing new. Go and test.
- The product owner decides what gets built. Recordings and personal data need consent beforehand.

## Deliver

1. The answer first: what we know, how sure we are, what to do now.
2. A table: observation, how many people, what it may mean, another explanation.
3. The hypothesis with the test, the threshold, the stop result, the cost and the end date.
4. A line for the participants: what happens with their input, when they hear more and from whom.
5. What you assumed, next to the text and never inside it.

> **Weak:** "Users want an export button. Test whether they like it."
>
> **Strong:** "4 of 6 planners copied the report to a spreadsheet last week to check the totals. They may not trust the totals, and an export would hide that. Test: show six other planners how each total is built up. If four or more still copy it, this explanation is wrong and we stop."

## Final check

- [ ] Can the reader tell observation from interpretation in every line?
- [ ] Did I name who is missing from the sample and one other explanation?
- [ ] Is there a result that would make us stop, chosen beforehand?
- [ ] Is it clear who decides?

## Related

- `idea-validation` when the question is whether the whole business idea holds.
- `experiment-analysis` when the test has run and there are numbers to read.
- `privacy-and-gdpr` when you record people or keep their data.
