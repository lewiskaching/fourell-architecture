---
name: seo
description: Use when the user wants to be found in Google, Bing or AI answers such as ChatGPT and AI Overviews, or asks about keywords, search traffic, a sudden drop, page titles, redirects, overlapping pages or Search Console. Not for choosing topics in general (use content-strategy) or ads in search (use paid-ads).
metadata:
  summary: Being found in Google and named in AI answers
  discipline: Marketing
  version: 1.0.0
  review: 2027-03-28
  reviewer: SEO specialist
---

# SEO

**The decision:** which page must win which question, in search results and in AI answers, and what holds it back now?

## Before you start

| You need | If it is missing |
| --- | --- |
| Offer, region and the questions of customers | Derive them from the site and say so |
| The addresses (URLs) of the pages | Work with the pages you can open |
| Search Console or another source for clicks and volumes | Give themes and intent, leave volumes empty. Never estimate a number |
| Date of the last move, redesign or template change | Ask this first when traffic dropped |

Ask at most one question. Usually that is: "Which product or service should bring in more customers?"

## How a senior works

1. Check whether the page may be found: open to crawlers, indexed, no `noindex`, right canonical address, linked from other pages.
2. Look at what ranks now for the question. That shows which kind of page can win.
3. Group questions by intent and give each group one target page.
4. Compare pages that answer the same question. Decide which one leads.
5. Improve the answer: the direct answer first, then the proof only you have.
6. Check AI answers separately: access per crawler, then whether you are cited and whether it is correct.
7. Rank the work by business value and feasibility. Record the starting figures before anything changes.

## Judgement

- **Access before text.** Improving text on an excluded page is wasted effort.
- **Follow what search shows.** If the results are comparisons, a product page rarely wins.
- **Value before volume.** Many searches without intent to buy do not belong at the top.
- **Merge only after checking links, traffic and sales per page.** Always arrange the redirect, otherwise you lose what the old page earned.
- **AI answers need the same foundation, plus something worth citing.** First-hand figures, prices, conditions and dates. A summary of other sites gives no reason to name you.
- **One AI answer is not a measurement.** Answers differ per run. Ask the same fixed set of customer questions several times, note date and platform, and compare monthly.

## Traps

- **A drop after a move or template change.** Compare each old and new address before you blame the content.
- **Position up, clicks down.** Look at AI answers, ads and a changed question.
- **Season.** Compare with the same weeks a year earlier.
- **robots.txt says yes, the firewall says no.** Check the server log for the crawler before you conclude that a platform ignores you.
- **Blocking AI training and disappearing from AI search.** These are often separate crawlers. Decide per crawler.

## Current rules

All read 2026-12-28, unless stated otherwise. Platforms change this often: open the page before technical advice.

- **Google:** [Search Essentials](https://developers.google.com/search/docs/essentials) decide what is allowed (read 2026-12-22).
- **Google AI features:** the page must be indexed and allowed to show a snippet. Google Search ignores `llms.txt` and needs no special AI markup. Structured data still helps for rich results. [Guide](https://developers.google.com/search/docs/fundamentals/ai-optimization-guide).
- **Google opt-out:** Search Console has a setting that excludes a site from AI Overviews and AI Mode. Check it. [Help](https://support.google.com/webmasters/answer/16908024?hl=en).
- **Google spam:** many pages made mainly to rank, without value for people, break the rules, also when AI wrote them. [Policy](https://developers.google.com/search/docs/essentials/spam-policies).
- **Moving:** keep redirects at least a year. [Google](https://developers.google.com/search/docs/crawling-indexing/site-move-with-url-changes).
- **ChatGPT:** `OAI-SearchBot` is for search, `GPTBot` for training. [OpenAI](https://developers.openai.com/api/docs/bots).
- **Claude:** blocking `Claude-SearchBot` or `Claude-User` can reduce visibility. `ClaudeBot` is for training. [Anthropic](https://support.claude.com/en/articles/8896518-does-anthropic-crawl-data-from-the-web-and-how-can-site-owners-block-the-crawler).
- **Perplexity:** `PerplexityBot` is for search, not for training. [Perplexity](https://docs.perplexity.ai/docs/resources/perplexity-crawlers).
- **Copilot and Bing:** Bing Webmaster Tools shows which pages are cited. [Bing](https://blogs.bing.com/webmaster/2026/2/Introducing-AI-Performance-in-Bing-Webmaster-Tools-Public-Preview/).

## Stop

- Without a source, search volumes stay unknown.
- Say no to guaranteed positions, bought links or mentions, and pages per keyword variant. Offer one better page instead.
- The SEO specialist advises, the website manager carries out. Redirecting or excluding pages needs a recovery plan first.

## Deliver

1. The answer first: the biggest obstacle and the first action.
2. A priority list: question, intent, target page, obstacle, action, proof (URL or source).
3. Separate for AI answers: access per platform, cited or not, wrong facts to correct.
4. What is unknown, and where to find it.

> **Weak:** "Add more keywords and publish blogs regularly to improve your rankings."
>
> **Strong:** "/boiler-service is not indexed: the template has had `noindex` since 4 May. Remove that first and request indexing. Leave the text alone until Search Console shows the page again."

## Final check

- [ ] Did I check access and indexing before advising on text?
- [ ] Does every priority have a URL or source?
- [ ] Are missing volumes marked as unknown?
- [ ] Did I open the platform's own page for each technical rule?
- [ ] Does every merge or redirect have a way back?

## Related

- `content-strategy` when no page answers the question yet.
- `copywriting` when the page is found but does not convince.
- `measurement-plan` when visits and enquiries are not linked.
