# Keeping the library good

A skill library gets old. Laws change, platforms change, and a newer AI needs less help. Three checks keep it honest.

| Check | Question | When |
| --- | --- | --- |
| `npm run sources` | Does every official page still say what our rules say it says? | Every week, by itself on GitHub |
| `npm run evals -- inventory` | Is the answer better with the skill than without? | With every change to a skill |
| `npm run evals -- --exam --against main` | Is this version better than the last one on questions the writer has never seen? | Before every release |

The first check costs nothing. The other two use Claude Code and stop at 5 dollars unless you change `--max`.

## Reading the result

| Result | Meaning | Decision |
| --- | --- | --- |
| better | The whole margin is above zero | Show it to a specialist |
| no proven difference | Could be chance | Only go on if the content asks for it, such as a new law |
| worse | Proven lower, or more than 2 points down | Do not ship. Or repeat once with `--repeat 5` |
| INVALID | Too many questions failed, or the cost limit was reached | Solve the cause and run again |

`CHANGED` in the source check means the page has different words now. Read it, correct the rule, and store the new quote and date. `UNREACHABLE` says nothing about the rule. Open the page yourself.

## Rules

1. **Whoever writes a skill does not read `exam.json`.** That includes an agent. Otherwise the library learns the answers and not the profession. That is why only totals are shown.
2. **A change to a skill never changes the exam or the way it is judged.** That is a separate change by a person.
3. **A question that ends up in a skill no longer counts.** The tests refuse it.
4. **A skill that adds nothing goes.** When a newer model does equally well without it, remove it. Rules about limits, decisions and data always stay.
5. **A good score is no approval.** A person who knows the profession approves the content.

The questions were written and judged by an AI. A score says something about the difference between two versions. It says nothing about the quality in a real company.
