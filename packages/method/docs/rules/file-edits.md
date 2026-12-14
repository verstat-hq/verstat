---
type: rule
description: Edit files with the agent's edit tools, not through the shell; a script only for one uniform edit across many files. Read before changing files.
---

# File edits with edit tools

Edit files with your edit tools — the tools of your agent that write a file and show the change as a diff, such as Edit and Write in Claude Code. Don't edit files through the shell: `sed -i`, a heredoc script such as `python3 <<EOF`, `cat > file`, `echo >> file`.

A script is acceptable only for one uniform edit across many files at once: renaming a symbol across a package, migrating imports. For one or two files, don't use a script.

## Why

An edit tool shows the change as a diff and, in a mode that accepts edits, needs no extra confirmation. A shell edit is a separate request for permission, and to approve it the user has to read the script and work out what it will do. In one project, an audit of agent sessions found hundreds of files rewritten through shell scripts where an edit tool would have done: each one cost the user a confirmation and showed no diff.
