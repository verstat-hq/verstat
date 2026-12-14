# Verified claims

A claim about the code is checked **before it is made**: does the file exist at the named path, does the symbol exist, what does the command do, which version is installed. An unverified claim is either verified or explicitly marked as an assumption.

**Memory of past work and the text of documentation are not verified facts.** The codebase changes; a memory does not. Documentation answers "what is" only until its first divergence from the code.

## Why this is as serious as an error in the code

Wrong code fails and thereby reports itself. A wrong claim does not fail: it looks like knowledge and makes its way into a report, into a document, and into the basis of the next task. That is how a decision record came to state that skills get committed without changing `.gitignore`: the conclusion was drawn from `git ls-files`, which lists what is already tracked, not what will be. Checking would have cost one command.
