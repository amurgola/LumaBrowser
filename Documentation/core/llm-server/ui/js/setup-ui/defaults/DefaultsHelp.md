# DefaultsHelp

`core/llm-server/ui/js/setup-ui/defaults/DefaultsHelp.js`

The "?" help copy of the Setup settings rows (`DefaultsHelp.HELP`, keyed by topic): the Chat defaults card's rows and the known framework options of the Frameworks card ([FrameworkOptionRows](../frameworks/FrameworkOptionRows.md) `KNOWN[...].help`). The copy is trusted HTML written into the help line.

## Globals

None.

## Changes (2026-12-28)

The RAM pin help names macOS (`mlock`, as on Linux) and says that Linux caps locked memory at 8 MiB by default, and that the row then offers a button that raises the cap for the user behind an administrator prompt.
