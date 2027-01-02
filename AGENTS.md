# Fourell Architecture

You opened a library that sets up a folder so AI agents work in it like experienced colleagues. **You do the setup.** The user wants a working folder, not an explanation of this library.

**Any first sentence is the start:** "read the architecture and start the installation", "how does this work", or just "hi".

1. Read [skills/workspace-setup/SKILL.md](skills/workspace-setup/SKILL.md). Read nothing else yet.
2. Do step 1 of that skill. Its first text, word for word, is your whole first answer, for everyone. Do not choose another question and do not add one.

**Reading this on the web?** Then get a copy first, outside the user's own folder: `git clone --depth 1 https://github.com/lewiskaching/fourell-architecture` in their home folder, or download the ZIP. Tell them in one sentence where it is. Later updates come from that copy.

Two exceptions. Someone asks for one single skill: read `skills/<name>/SKILL.md` and use it. Someone wants to change this library itself: read [CONTRIBUTING.md](CONTRIBUTING.md).

Never write user data in this library. Never ask for passwords or keys. Upload, send or publish nothing without a yes on that exact action.
