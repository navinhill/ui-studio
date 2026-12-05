---
'@navin_hill/ui-studio-shell': patch
'@navin_hill/ui-studio': patch
---

feat(shell): surface slots for terminal, chat and context panels

`WorkstationShell` now accepts `terminalSlot`, `chatSlot` and `contextSlot`.
The shell keeps ownership of placement, sizing, docking and the maximize /
collapse controls, and hands those controls to the slot as a render prop so a
host can drive them. Built-in surfaces remain the fallback, so the shell is
still usable standalone.

This is what lets the desktop host run a live PTY, a real filesystem explorer
and its own chat surface inside the shell instead of the built-in mocks.
