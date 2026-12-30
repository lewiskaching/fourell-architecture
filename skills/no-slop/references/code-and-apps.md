# Code and apps

Slop in code looks complete and breaks at the first real use, or works and cannot be changed by anyone. This also holds for a small script and a formula.

| Sign | Looks like | Do this |
| --- | --- | --- |
| Finished at the front only | A button without an action, a function that always returns the same, sample data | Build one thing to the end, or mark clearly what is not real yet |
| "It works" | Nobody ran it | Run it with real input, and say with what. Not possible? Say "not tested" in the first line |
| Errors that disappear | An empty `catch`, a default value when reading fails | Let it stop with a message that says what to do |
| Made-up parts | A package, option or address that does not exist | Look it up or run it before you use it |
| Tests that test nothing | A test that repeats the code, or checks that something exists | A test that fails when the behaviour is wrong. Break it once to see |
| More than was asked | Settings, layers and files "for later" | Remove everything the request does not need. Fewer lines, fewer mistakes |
| The same thing again | A second helper next to the one that exists | Search the project first and follow its habits |
| Comments that repeat | `// add one to count` above `count + 1` | Only the reason, a limit or a trap |
| Big words | "robust", "production-ready", "enterprise" | What it does, what it does not do, and what was tested |
| A pile of documents | A summary, a guide and a change report nobody asked for | One short note at the place where the next person looks |

**Check at the end:** can you explain every line that you leave behind? Then read the whole change once, as someone who has to repair it in a year.
